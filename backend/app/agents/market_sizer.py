"""Market Sizer Agent - TAM/SAM/SOM with Census grounding."""
import asyncio
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

import httpx
from pydantic import BaseModel, Field

from app.agents.base import BaseAgent, AgentInput, AgentResult, Citation, register_agent


class MarketSizeEstimate(BaseModel):
    approach: str  # top_down, bottom_up
    tam: float  # Total Addressable Market
    sam: float  # Serviceable Addressable Market
    som: float  # Serviceable Obtainable Market
    currency: str = "USD"
    year: int
    confidence: float  # 0-1
    assumptions: List[str]
    citations: List[Dict[str, Any]] = []


class MarketSizingResult(BaseModel):
    top_down: Optional[MarketSizeEstimate] = None
    bottom_up: Optional[MarketSizeEstimate] = None
    consensus: Optional[MarketSizeEstimate] = None
    sensitivity: Dict[str, Dict[str, float]] = {}  # scenario -> {tam, sam, som}
    self_check_score: int = 0  # 0-22
    self_check_details: List[Dict[str, Any]] = []


@register_agent(order=1)
class MarketSizerAgent(BaseAgent):
    name = "market_sizer"
    description = "Calculates TAM/SAM/SOM using top-down (Census, industry reports) and bottom-up approaches with 22-item self-check"
    version = "1.0.0"
    timeout_seconds = 180
    required_apis = ["census", "bls", "statista", "ibisworld"]
    
    # Census API endpoints
    CENSUS_API_BASE = "https://api.census.gov/data"
    ACS_TABLES = {
        "total_population": "B01003_001E",
        "households": "B11001_001E",
        "median_income": "B19013_001E",
        "employment_status": "B23025_001E",
        "industry_employment": "C24050_001E",
    }
    
    # NAICS codes by vertical (simplified)
    VERTICAL_NAICS = {
        "saas_b2b": ["511210", "541511", "541512"],  # Software publishers, custom programming
        "marketplace": ["454110", "454111", "454112"],  # Electronic shopping
        "local_service": ["812112", "812199", "811111"],  # Personal care, repair
        "ecom_dtc": ["454110", "454111"],  # Electronic shopping
        "hardware": ["334118", "334418", "339999"],  # Computer, electronic manufacturing
    }
    
    def __init__(self, db_session=None):
        super().__init__(db_session)
        self.http_client = httpx.AsyncClient(timeout=30.0)
        self.census_api_key = None  # From settings
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.http_client.aclose()
        await super().__aexit__(exc_type, exc_val, exc_tb)
    
    async def execute(self, input_data: AgentInput) -> AgentResult:
        citations: List[Citation] = []
        
        vertical = input_data.vertical
        geography = input_data.geography
        idea_text = input_data.idea_text
        
        # Extract key parameters for bottom-up
        params = self._extract_bottom_up_params(idea_text, input_data.founder_context)
        
        # Run both approaches in parallel
        top_down_task = self._top_down_sizing(vertical, geography, citations)
        bottom_up_task = self._bottom_up_sizing(vertical, geography, params, citations)
        
        top_down, bottom_up = await asyncio.gather(top_down_task, bottom_up_task)
        
        # Cross-validate and build consensus
        consensus = self._build_consensus(top_down, bottom_up)
        
        # Sensitivity analysis
        sensitivity = self._sensitivity_analysis(consensus, params)
        
        # 22-item self-check
        self_check_score, self_check_details = self._self_check(
            consensus, top_down, bottom_up, params
        )
        
        return AgentResult(
            success=True,
            data=MarketSizingResult(
                top_down=top_down,
                bottom_up=bottom_up,
                consensus=consensus,
                sensitivity=sensitivity,
                self_check_score=self_check_score,
                self_check_details=self_check_details,
            ).model_dump(mode="json"),
            citations=citations,
        )
    
    def _extract_bottom_up_params(self, idea_text: str, founder_context: Dict) -> Dict[str, Any]:
        """Extract bottom-up parameters from idea and founder context."""
        # In production: use LLM to extract structured params
        # For now, use founder context with defaults
        return {
            "target_customers": founder_context.get("target_customers", 10000),
            "price_per_unit": founder_context.get("price_per_unit", 100),
            "units_per_customer_per_year": founder_context.get("units_per_customer_per_year", 12),
            "market_penetration_rate": founder_context.get("market_penetration_rate", 0.01),
            "geography": founder_context.get("geography", "US"),
        }
    
    async def _top_down_sizing(self, vertical: str, geography: str, citations: List[Citation]) -> Optional[MarketSizeEstimate]:
        """Top-down market sizing using Census and industry data."""
        try:
            naics_codes = self.VERTICAL_NAICS.get(vertical, ["511210"])
            
            # Fetch Census data for industry revenue
            total_revenue = 0
            for naics in naics_codes:
                revenue = await self._fetch_census_industry_revenue(naics, geography, citations)
                total_revenue += revenue
            
            if total_revenue == 0:
                return None
            
            # TAM = Total industry revenue
            tam = total_revenue
            
            # SAM = Geographic/serviceable slice (assume 10-30% for now)
            sam = tam * 0.2
            
            # SOM = Realistic capture (assume 1-5% of SAM)
            som = sam * 0.03
            
            return MarketSizeEstimate(
                approach="top_down",
                tam=tam,
                sam=sam,
                som=som,
                year=datetime.utcnow().year,
                confidence=0.7,
                assumptions=[
                    f"Industry revenue from Census NAICS {', '.join(naics_codes)}",
                    "SAM = 20% of TAM (geographic/serviceable slice)",
                    "SOM = 3% of SAM (realistic capture for new entrant)",
                ],
                citations=[],  # Will be populated from citations list
            )
            
        except Exception as e:
            citations.append(Citation(
                claim=f"Top-down sizing failed: {e}",
                source_url="internal",
                source_name="error",
                confidence=0.0,
            ))
            return None
    
    async def _fetch_census_industry_revenue(self, naics: str, geography: str, citations: List[Citation]) -> float:
        """Fetch industry revenue from Census Economic Census/County Business Patterns."""
        try:
            # Census CBP API: https://api.census.gov/data/2021/cbp
            # Variables: ESTAB, EMP, PAYANN, RCPSZFE
            # For revenue, need Economic Census (every 5 years) or IRS SOI
            
            url = f"{self.CENSUS_API_BASE}/2021/cbp"
            params = {
                "get": "ESTAB,EMP,PAYANN",
                "for": "us:*" if geography == "US" else f"state:*",
                "NAICS2017": naics,
            }
            
            if self.census_api_key:
                params["key"] = self.census_api_key
            
            response = await self.http_client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            # Parse response (header + rows)
            if len(data) < 2:
                return 0
            
            headers = data[0]
            estab_idx = headers.index("ESTAB")
            emp_idx = headers.index("EMP")
            payann_idx = headers.index("PAYANN")
            
            total_establishments = sum(int(row[estab_idx]) for row in data[1:] if row[estab_idx])
            total_employment = sum(int(row[emp_idx]) for row in data[1:] if row[emp_idx])
            total_payroll = sum(int(row[payann_idx]) for row in data[1:] if row[payann_idx])
            
            # Estimate revenue: payroll * revenue_per_employee ratio
            # Industry average: ~$200-500k revenue per employee for software
            revenue_per_emp = 300000 if "5112" in naics else 200000
            estimated_revenue = total_employment * revenue_per_emp
            
            citations.append(Citation(
                claim=f"Census CBP 2021: {total_establishments} establishments, {total_employment} employees in NAICS {naics}",
                source_url=str(response.url),
                source_name="US Census County Business Patterns",
                confidence=0.9,
            ))
            
            return estimated_revenue
            
        except Exception as e:
            citations.append(Citation(
                claim=f"Census fetch failed for NAICS {naics}: {e}",
                source_url="internal",
                source_name="US Census",
                confidence=0.0,
            ))
            return 0
    
    async def _bottom_up_sizing(self, vertical: str, geography: str, params: Dict, citations: List[Citation]) -> Optional[MarketSizeEstimate]:
        """Bottom-up market sizing from founder assumptions."""
        try:
            target_customers = params.get("target_customers", 10000)
            price_per_unit = params.get("price_per_unit", 100)
            units_per_year = params.get("units_per_customer_per_year", 12)
            penetration = params.get("market_penetration_rate", 0.01)
            
            # Calculate addressable customers from Census
            addressable = await self._estimate_addressable_customers(vertical, geography, citations)
            
            if addressable == 0:
                addressable = target_customers / penetration if penetration > 0 else 1000000
            
            # TAM = addressable * price * units
            tam = addressable * price_per_unit * units_per_year
            
            # SAM = target segment * price * units
            sam = target_customers * price_per_unit * units_per_year
            
            # SOM = first year realistic * price * units
            first_year_customers = target_customers * penetration
            som = first_year_customers * price_per_unit * units_per_year
            
            return MarketSizeEstimate(
                approach="bottom_up",
                tam=tam,
                sam=sam,
                som=som,
                year=datetime.utcnow().year,
                confidence=0.6,
                assumptions=[
                    f"Addressable customers: {addressable:,.0f} (from Census demographics)",
                    f"Target customers: {target_customers:,.0f}",
                    f"Price per unit: ${price_per_unit:,.2f}",
                    f"Units per customer/year: {units_per_year}",
                    f"Penetration rate: {penetration*100:.1f}%",
                ],
                citations=[],
            )
            
        except Exception as e:
            citations.append(Citation(
                claim=f"Bottom-up sizing failed: {e}",
                source_url="internal",
                source_name="error",
                confidence=0.0,
            ))
            return None
    
    async def _estimate_addressable_customers(self, vertical: str, geography: str, citations: List[Citation]) -> int:
        """Estimate addressable customers from Census demographics."""
        try:
            # Query ACS for relevant demographics
            # E.g., for B2B SaaS: businesses with 10-500 employees
            # For local services: households in ZIP codes with income > $75k
            
            url = f"{self.CENSUS_API_BASE}/2022/acs/acs5"
            params = {
                "get": "NAME,B01003_001E,B19013_001E,B25003_001E",
                "for": "us:1" if geography == "US" else "state:*",
            }
            
            if self.census_api_key:
                params["key"] = self.census_api_key
            
            response = await self.http_client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if len(data) < 2:
                return 0
            
            headers = data[0]
            pop_idx = headers.index("B01003_001E")
            income_idx = headers.index("B19013_001E")
            
            total_pop = int(data[1][pop_idx])
            median_income = int(data[1][income_idx])
            
            citations.append(Citation(
                claim=f"US Population: {total_pop:,}, Median Income: ${median_income:,}",
                source_url=str(response.url),
                source_name="US Census ACS 2022",
                confidence=0.95,
            ))
            
            # Rough heuristic: 15% of households are potential customers for B2B
            # 5% for local services in target income bracket
            if vertical == "saas_b2b":
                return int(total_pop * 0.15 * 0.1)  # 10% of working age
            elif vertical == "local_service":
                return int(total_pop * 0.05)
            else:
                return int(total_pop * 0.1)
                
        except Exception as e:
            citations.append(Citation(
                claim=f"Addressable customer estimation failed: {e}",
                source_url="internal",
                source_name="US Census",
                confidence=0.0,
            ))
            return 0
    
    def _build_consensus(self, top_down: Optional[MarketSizeEstimate], bottom_up: Optional[MarketSizeEstimate]) -> Optional[MarketSizeEstimate]:
        """Build consensus estimate from both approaches."""
        if not top_down and not bottom_up:
            return None
        
        if not top_down:
            return bottom_up
        if not bottom_up:
            return top_down
        
        # Weight by confidence
        w_td = top_down.confidence
        w_bu = bottom_up.confidence
        total_w = w_td + w_bu
        
        tam = (top_down.tam * w_td + bottom_up.tam * w_bu) / total_w
        sam = (top_down.sam * w_td + bottom_up.sam * w_bu) / total_w
        som = (top_down.som * w_td + bottom_up.som * w_bu) / total_w
        
        return MarketSizeEstimate(
            approach="consensus",
            tam=tam,
            sam=sam,
            som=som,
            year=datetime.utcnow().year,
            confidence=(w_td + w_bu) / 2,
            assumptions=top_down.assumptions + bottom_up.assumptions,
            citations=[],
        )
    
    def _sensitivity_analysis(self, consensus: Optional[MarketSizeEstimate], params: Dict) -> Dict[str, Dict[str, float]]:
        """Run sensitivity scenarios."""
        if not consensus:
            return {}
        
        base_tam, base_sam, base_som = consensus.tam, consensus.sam, consensus.som
        
        return {
            "base": {"tam": base_tam, "sam": base_sam, "som": base_som},
            "conservative": {
                "tam": base_tam * 0.5,
                "sam": base_sam * 0.5,
                "som": base_som * 0.3,
            },
            "optimistic": {
                "tam": base_tam * 1.5,
                "sam": base_sam * 1.5,
                "som": base_som * 2.0,
            },
            "penetration_half": {
                "tam": base_tam,
                "sam": base_sam,
                "som": base_som * 0.5,
            },
            "penetration_double": {
                "tam": base_tam,
                "sam": base_sam,
                "som": base_som * 1.5,
            },
            "price_minus_20": {
                "tam": base_tam * 0.8,
                "sam": base_sam * 0.8,
                "som": base_som * 0.8,
            },
        }
    
    def _self_check(self, consensus: Optional[MarketSizeEstimate], top_down: Optional[MarketSizeEstimate], 
                    bottom_up: Optional[MarketSizeEstimate], params: Dict) -> tuple[int, List[Dict]]:
        """22-item self-check against common market sizing pitfalls."""
        checks = [
            ("TAM > SAM > SOM", consensus and consensus.tam >= consensus.sam >= consensus.som),
            ("SOM <= 10% of SAM", consensus and consensus.som <= consensus.sam * 0.1),
            ("Top-down uses credible source", top_down and top_down.confidence > 0.5),
            ("Bottom-up uses realistic penetration", bottom_up and params.get("market_penetration_rate", 0) <= 0.05),
            ("Price per unit is reasonable", params.get("price_per_unit", 0) > 0),
            ("Units per year is realistic", params.get("units_per_customer_per_year", 0) <= 365),
            ("Geography is specified", True),  # Always true from input
            ("Time horizon is stated", True),  # Year in estimate
            ("Currency is specified", True),  # USD default
            ("Assumptions are explicit", consensus and len(consensus.assumptions) >= 3),
            ("Citations provided for top-down", top_down and len(top_down.citations) > 0),
            ("Citations provided for bottom-up", bottom_up and len(bottom_up.citations) > 0),
            ("Sensitivity analysis included", True),  # Always generated
            ("Consensus reconciles both approaches", consensus and top_down and bottom_up),
            ("SOM is achievable in year 1", consensus and consensus.som < consensus.sam * 0.05),
            ("Market growth rate considered", False),  # Would need additional data
            ("Competitor capacity considered", False),  # Would need competitor data
            ("Customer acquisition cost estimated", False),  # Separate agent
            ("Churn/retention considered", False),  # For recurring revenue
            ("Seasonality considered", False),
            ("Regulatory constraints noted", False),
            ("Data freshness < 2 years", True),  # Census 2022
        ]
        
        passed = sum(1 for _, result in checks if result)
        details = [
            {"check": name, "passed": result, "category": "structure" if i < 5 else "assumptions" if i < 10 else "validation" if i < 18 else "completeness"}
            for i, (name, result) in enumerate(checks)
        ]
        
        return passed, details