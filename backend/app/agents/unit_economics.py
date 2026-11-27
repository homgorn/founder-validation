"""Unit Economics Agent - Port of founder-cfo unit_economics.py with benchmark integration."""
import math
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID
from pydantic import BaseModel, Field

from app.agents.base import BaseAgent, AgentInput, AgentResult, Citation, register_agent
from app.models.project import Benchmark


class UnitEconomicsInput(BaseModel):
    """Structured input for unit economics calculation."""
    business: str
    unit: str = "unit"
    price: float
    variable: List[Dict[str, Any]]  # [{"label": str, "cost": float}]
    fixed_monthly: List[Dict[str, Any]]  # [{"label": str, "cost": float}]
    startup: List[Dict[str, Any]]  # [{"label": str, "cost": float}]
    days_per_month: int = 30
    capacity_per_day: Optional[float] = None
    plan_per_day: float
    ramp_per_day: List[float]  # 12 months


class UnitEconomicsResult(BaseModel):
    business: str
    unit: str
    price: float
    variable_per_unit: float
    contribution: float
    contribution_pct: float
    fixed_monthly: float
    startup: float
    plan_per_day: float
    margin_at_plan: float
    breakeven_per_day: float
    capacity_per_day: Optional[float]
    year1_revenue: float
    year1_profit: float
    year1_after_startup: float
    payback_month: Optional[int]
    cash_needed: float
    months: List[Dict[str, Any]]
    flags: List[str]
    sensitivity: List[Dict[str, Any]]
    benchmark_comparison: Dict[str, Any] = {}


@register_agent(order=6)
class UnitEconomicsAgent(BaseAgent):
    name = "unit_economics"
    description = "Calculates unit economics: contribution margin, break-even, year 1 projections, cash needs, payback, and sensitivity analysis with benchmark comparison"
    version = "1.0.0"
    timeout_seconds = 60
    required_apis = []
    
    def __init__(self, db_session=None):
        super().__init__(db_session)
    
    async def execute(self, input_data: AgentInput) -> AgentResult:
        citations: List[Citation] = []
        
        # Build input from previous agents + founder context
        economics_input = self._build_input(input_data, citations)
        
        if not economics_input:
            return AgentResult(
                success=False,
                data={},
                error="Insufficient data for unit economics. Need price, variable costs, fixed costs, startup costs, and volume plan.",
                citations=citations,
            )
        
        # Run analysis
        result = self._analyse(economics_input)
        sensitivity = self._sensitivity(economics_input)
        
        # Compare with benchmarks
        benchmark_comparison = await self._compare_benchmarks(input_data.vertical, result)
        
        return AgentResult(
            success=True,
            data=UnitEconomicsResult(
                **result,
                sensitivity=sensitivity,
                benchmark_comparison=benchmark_comparison,
            ).model_dump(mode="json"),
            citations=citations,
        )
    
    def _build_input(self, input_data: AgentInput, citations: List[Citation]) -> Optional[UnitEconomicsInput]:
        """Build UnitEconomicsInput from agent outputs and founder context."""
        fc = input_data.founder_context
        prev_outputs = input_data.previous_agent_outputs
        
        # Price from pricing agent or founder context
        price = fc.get("price") or prev_outputs.get("pricing", {}).get("recommended_price")
        if not price:
            return None
        
        # Variable costs from supplier agent or founder context
        variable = fc.get("variable_costs") or prev_outputs.get("suppliers", {}).get("variable_costs", [])
        if not variable:
            # Use defaults based on vertical
            variable = self._default_variable_costs(input_data.vertical, price)
            citations.append(Citation(
                claim="Used default variable costs for vertical",
                source_url="internal",
                source_name="defaults",
                confidence=0.4,
            ))
        
        # Fixed costs from ops agent or founder context
        fixed_monthly = fc.get("fixed_costs") or prev_outputs.get("operations", {}).get("fixed_costs", [])
        if not fixed_monthly:
            fixed_monthly = self._default_fixed_costs(input_data.vertical)
            citations.append(Citation(
                claim="Used default fixed costs for vertical",
                source_url="internal",
                source_name="defaults",
                confidence=0.4,
            ))
        
        # Startup costs
        startup = fc.get("startup_costs") or prev_outputs.get("operations", {}).get("startup_costs", [])
        if not startup:
            startup = self._default_startup_costs(input_data.vertical)
            citations.append(Citation(
                claim="Used default startup costs for vertical",
                source_url="internal",
                source_name="defaults",
                confidence=0.4,
            ))
        
        # Volume plan
        plan_per_day = fc.get("plan_per_day") or prev_outputs.get("market_sizer", {}).get("som_first_year_customers", 0) / 365
        if not plan_per_day:
            plan_per_day = 10  # Default
            citations.append(Citation(
                claim="Used default plan volume",
                source_url="internal",
                source_name="defaults",
                confidence=0.3,
            ))
        
        # Ramp from market sizer or default
        ramp = prev_outputs.get("market_sizer", {}).get("monthly_ramp")
        if not ramp:
            ramp = self._default_ramp(plan_per_day)
            citations.append(Citation(
                claim="Used default linear ramp",
                source_url="internal",
                source_name="defaults",
                confidence=0.4,
            ))
        
        return UnitEconomicsInput(
            business=input_data.idea_text[:100],
            unit=fc.get("unit", "unit"),
            price=price,
            variable=variable,
            fixed_monthly=fixed_monthly,
            startup=startup,
            days_per_month=30,
            capacity_per_day=fc.get("capacity_per_day"),
            plan_per_day=plan_per_day,
            ramp_per_day=ramp,
        )
    
    def _default_variable_costs(self, vertical: str, price: float) -> List[Dict[str, Any]]:
        """Default variable costs by vertical as % of price."""
        defaults = {
            "saas_b2b": [
                {"label": "Payment processing (2.9% + 30¢)", "cost": price * 0.029 + 0.30},
                {"label": "Hosting/infrastructure (5%)", "cost": price * 0.05},
                {"label": "Customer support (3%)", "cost": price * 0.03},
            ],
            "marketplace": [
                {"label": "Payment processing (2.9% + 30¢)", "cost": price * 0.029 + 0.30},
                {"label": "Platform fees/insurance (5%)", "cost": price * 0.05},
            ],
            "local_service": [
                {"label": "Materials/COGS (30%)", "cost": price * 0.30},
                {"label": "Payment processing (2.9% + 30¢)", "cost": price * 0.029 + 0.30},
            ],
            "ecom_dtc": [
                {"label": "Product COGS (40%)", "cost": price * 0.40},
                {"label": "Shipping/fulfillment (15%)", "cost": price * 0.15},
                {"label": "Payment processing (2.9% + 30¢)", "cost": price * 0.029 + 0.30},
            ],
            "hardware": [
                {"label": "BOM (50%)", "cost": price * 0.50},
                {"label": "Manufacturing/assembly (15%)", "cost": price * 0.15},
                {"label": "Shipping/warranty (10%)", "cost": price * 0.10},
            ],
        }
        return defaults.get(vertical, [{"label": "Variable costs (30%)", "cost": price * 0.30}])
    
    def _default_fixed_costs(self, vertical: str) -> List[Dict[str, Any]]:
        defaults = {
            "saas_b2b": [
                {"label": "Engineering salaries", "cost": 15000},
                {"label": "Sales & marketing", "cost": 10000},
                {"label": "Rent & utilities", "cost": 3000},
                {"label": "Software & tools", "cost": 2000},
            ],
            "local_service": [
                {"label": "Labor", "cost": 15000},
                {"label": "Rent + utilities", "cost": 8000},
                {"label": "Insurance", "cost": 1000},
            ],
            "ecom_dtc": [
                {"label": "Marketing (ads)", "cost": 10000},
                {"label": "Warehouse/fulfillment", "cost": 5000},
                {"label": "Salaries", "cost": 8000},
            ],
        }
        return defaults.get(vertical, [{"label": "Fixed costs", "cost": 10000}])
    
    def _default_startup_costs(self, vertical: str) -> List[Dict[str, Any]]:
        defaults = {
            "saas_b2b": [
                {"label": "Product development", "cost": 25000},
                {"label": "Legal & incorporation", "cost": 5000},
                {"label": "Initial marketing", "cost": 10000},
            ],
            "local_service": [
                {"label": "Lease deposit", "cost": 10000},
                {"label": "Build-out/renovation", "cost": 15000},
                {"label": "Equipment", "cost": 8000},
                {"label": "Licenses & permits", "cost": 3000},
                {"label": "Opening inventory", "cost": 5000},
            ],
        }
        return defaults.get(vertical, [{"label": "Startup costs", "cost": 20000}])
    
    def _default_ramp(self, plan_per_day: float) -> List[float]:
        """Generate a realistic ramp curve."""
        return [
            plan_per_day * 0.15,
            plan_per_day * 0.25,
            plan_per_day * 0.35,
            plan_per_day * 0.45,
            plan_per_day * 0.55,
            plan_per_day * 0.65,
            plan_per_day * 0.72,
            plan_per_day * 0.78,
            plan_per_day * 0.83,
            plan_per_day * 0.87,
            plan_per_day * 0.90,
            plan_per_day * 0.92,
        ]
    
    def _analyse(self, spec: UnitEconomicsInput) -> Dict[str, Any]:
        """Core analysis - ported from unit_economics.py."""
        p = spec.price
        var = sum(float(v["cost"]) for v in spec.variable)
        fixed = sum(float(f["cost"]) for f in spec.fixed_monthly)
        startup = sum(float(s["cost"]) for s in spec.startup)
        days = float(spec.days_per_month)
        
        plan = spec.plan_per_day
        ramp = [float(v) for v in spec.ramp_per_day]
        if len(ramp) != 12:
            raise ValueError("ramp_per_day must have 12 values")
        
        contribution = p - var
        contribution_pct = contribution / p if p > 0 else 0
        breakeven_day = math.inf if contribution <= 0 else fixed / (contribution * days)
        plan_units_month = plan * days
        margin_at_plan = (contribution - (fixed / plan_units_month if plan_units_month else math.inf)) / p if p > 0 else 0
        
        months = []
        cumulative = -startup
        payback_month = None
        
        for m, per_day in enumerate(ramp, start=1):
            units = per_day * days
            revenue = units * p
            variable_cost = units * var
            profit = revenue - variable_cost - fixed
            cumulative += profit
            if payback_month is None and cumulative >= 0:
                payback_month = m
            months.append({
                "month": m, "per_day": per_day, "units": units,
                "revenue": revenue, "variable": variable_cost, "fixed": fixed,
                "profit": profit, "cumulative": cumulative,
            })
        
        year_profit = sum(m["profit"] for m in months)
        year_revenue = sum(m["revenue"] for m in months)
        lowest = min([-startup] + [m["cumulative"] for m in months])
        cash_needed = -lowest
        
        flags = []
        if contribution <= 0:
            flags.append("Each unit loses money before fixed costs: price below variable cost.")
        if spec.capacity_per_day is not None and breakeven_day > spec.capacity_per_day:
            flags.append(f"Break-even needs {breakeven_day:,.0f} {spec.unit}s/day but capacity is {spec.capacity_per_day}.")
        if spec.capacity_per_day is not None and plan > spec.capacity_per_day:
            flags.append(f"Plan ({plan:,.0f}/day) exceeds capacity ({spec.capacity_per_day}).")
        if year_profit < 0:
            flags.append(f"Year 1 loses money on operations (${year_profit:,.0f}).")
        if payback_month is None:
            flags.append("Startup spend not earned back within year 1.")
        
        return {
            "business": spec.business,
            "unit": spec.unit,
            "price": p,
            "variable_per_unit": var,
            "contribution": contribution,
            "contribution_pct": contribution_pct,
            "fixed_monthly": fixed,
            "startup": startup,
            "plan_per_day": plan,
            "margin_at_plan": margin_at_plan,
            "breakeven_per_day": breakeven_day,
            "capacity_per_day": spec.capacity_per_day,
            "year1_revenue": year_revenue,
            "year1_profit": year_profit,
            "year1_after_startup": year_profit - startup,
            "payback_month": payback_month,
            "cash_needed": cash_needed,
            "months": months,
            "flags": flags,
        }
    
    def _sensitivity(self, spec: UnitEconomicsInput) -> List[Dict[str, Any]]:
        """Three standard what-if scenarios."""
        base = self._analyse(spec)
        rows = [("Base plan", base)]
        
        # Price -10%
        spec_price = UnitEconomicsInput(**spec.model_dump(), price=base["price"] * 0.9)
        rows.append(("Price -10%", self._analyse(spec_price)))
        
        # Volume -20%
        spec_vol = UnitEconomicsInput(
            **spec.model_dump(),
            plan_per_day=spec.plan_per_day * 0.8,
            ramp_per_day=[v * 0.8 for v in spec.ramp_per_day],
        )
        rows.append(("Volume -20%", self._analyse(spec_vol)))
        
        # Unit costs +15%
        spec_cost = UnitEconomicsInput(
            **spec.model_dump(),
            variable=[{"label": v["label"], "cost": float(v["cost"]) * 1.15} for v in spec.variable],
        )
        rows.append(("Unit costs +15%", self._analyse(spec_cost)))
        
        results = []
        for name, s in rows:
            be = s["breakeven_per_day"]
            results.append({
                "scenario": name,
                "margin_at_plan": round(s["margin_at_plan"] * 100, 1),
                "breakeven_per_day": "never" if math.isinf(be) else round(be),
                "year1_profit": round(s["year1_profit"]),
                "cash_needed": round(s["cash_needed"]),
            })
        return results
    
    async def _compare_benchmarks(self, vertical: str, result: Dict) -> Dict[str, Any]:
        """Compare key metrics with benchmark database."""
        if not self.db:
            return {}
        
        try:
            from sqlalchemy import select
            from app.models.project import Benchmark, Vertical
            
            metrics = ["cac", "ltv", "churn_monthly", "gross_margin", "payback_months"]
            stage = "seed"  # Default
            geography = "US"
            
            comparison = {}
            for metric in metrics:
                stmt = select(Benchmark).where(
                    Benchmark.vertical == Vertical(vertical),
                    Benchmark.stage == stage,
                    Benchmark.geography == geography,
                    Benchmark.metric_name == metric,
                ).order_by(Benchmark.as_of_date.desc()).limit(1)
                
                db_result = await self.db.execute(stmt)
                benchmark = db_result.scalar_one_or_none()
                
                if benchmark:
                    # Map our result to benchmark metric
                    our_value = None
                    if metric == "gross_margin":
                        our_value = result["contribution_pct"] * 100
                    elif metric == "payback_months":
                        our_value = result["payback_month"] or 0
                    
                    if our_value is not None:
                        comparison[metric] = {
                            "our_value": our_value,
                            "benchmark_p25": float(benchmark.p25),
                            "benchmark_p50": float(benchmark.p50),
                            "benchmark_p75": float(benchmark.p75),
                            "percentile": self._calculate_percentile(our_value, benchmark),
                            "source": benchmark.source,
                        }
            
            return comparison
        except Exception:
            return {}
    
    def _calculate_percentile(self, value: float, benchmark: Benchmark) -> str:
        if value <= benchmark.p25:
            return "<25th"
        elif value <= benchmark.p50:
            return "25-50th"
        elif value <= benchmark.p75:
            return "50-75th"
        else:
            return ">75th"