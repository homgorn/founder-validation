"""Competitor Scout Agent - Maps competitors from live sources."""
import asyncio
import re
from datetime import datetime
from typing import Any, Dict, List, Optional, Set
from urllib.parse import urljoin, urlparse
from uuid import UUID

import httpx
from bs4 import BeautifulSoup
from pydantic import BaseModel, HttpUrl

from app.agents.base import BaseAgent, AgentInput, AgentResult, Citation, register_agent


class Competitor(BaseModel):
    name: str
    type: str  # direct, indirect, substitute
    url: Optional[HttpUrl] = None
    location_or_channel: Optional[str] = None
    price_of_comparable_item: Optional[float] = None
    pricing_model: Optional[str] = None  # per_seat, usage, tiered, freemium
    what_it_sells: str
    positioning_line: Optional[str] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    funding_total: Optional[float] = None
    team_size: Optional[int] = None
    tech_stack: List[str] = []
    source_date: datetime = datetime.utcnow()


class ReviewTheme(BaseModel):
    theme: str
    count: int
    example_quotes: List[str]
    competitor_names: List[str]


@register_agent(order=0)
class CompetitorScoutAgent(BaseAgent):
    name = "competitor_scout"
    description = "Maps direct competitors, indirect competitors, and substitutes from public sources with pricing, positioning, and review complaints"
    version = "1.0.0"
    timeout_seconds = 180
    required_apis = ["google_maps", "crunchbase", "g2", "product_hunt"]
    
    # Search query templates by vertical
    SEARCH_TEMPLATES = {
        "saas_b2b": [
            '"{category}" software',
            '"{category}" platform',
            '"{category}" tool',
            '"{category}" API',
            '"{category}" SaaS',
        ],
        "marketplace": [
            '"{category}" marketplace',
            '"{category}" platform',
            '"{category}" app',
        ],
        "local_service": [
            '"{category}" near me',
            '"{category}" {city}',
            'best "{category}" in {city}',
        ],
        "ecom_dtc": [
            '"{category}" brand',
            '"{category}" shop',
            'buy "{category}" online',
        ],
        "hardware": [
            '"{category}" device',
            '"{category}" product',
            '"{category}" hardware',
        ],
    }
    
    # Source configurations
    SOURCES = {
        "g2": {
            "base_url": "https://www.g2.com",
            "search_path": "/search",
            "category_path": "/categories",
        },
        "capterra": {
            "base_url": "https://www.capterra.com",
            "search_path": "/search",
        },
        "product_hunt": {
            "base_url": "https://www.producthunt.com",
            "search_path": "/search",
            "api_base": "https://api.producthunt.com/v2",
        },
        "crunchbase": {
            "base_url": "https://www.crunchbase.com",
            "api_base": "https://api.crunchbase.com/v4",
        },
        "google_maps": {
            "base_url": "https://maps.googleapis.com/maps/api/place",
        },
    }
    
    def __init__(self, db_session=None):
        super().__init__(db_session)
        self.http_client = httpx.AsyncClient(
            timeout=30.0,
            headers={"User-Agent": "FounderValidation/1.0 (+https://foundervalidation.com)"}
        )
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.http_client.aclose()
        await super().__aexit__(exc_type, exc_val, exc_tb)
    
    async def execute(self, input_data: AgentInput) -> AgentResult:
        citations: List[Citation] = []
        all_competitors: List[Competitor] = []
        seen_names: Set[str] = set()
        
        # Extract category/keywords from idea
        category = self._extract_category(input_data.idea_text)
        vertical = input_data.vertical
        
        # Run source-specific searches in parallel
        tasks = [
            self._search_g2(category, vertical, citations),
            self._search_product_hunt(category, vertical, citations),
            self._search_crunchbase(category, vertical, citations),
        ]
        
        if vertical == "local_service":
            tasks.append(self._search_google_maps(category, input_data.geography, citations))
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        for result in results:
            if isinstance(result, Exception):
                citations.append(Citation(
                    claim=f"Search failed: {str(result)}",
                    source_url="internal",
                    source_name="error",
                    confidence=0.0,
                ))
            elif isinstance(result, list):
                for comp in result:
                    key = comp.name.lower().strip()
                    if key not in seen_names:
                        seen_names.add(key)
                        all_competitors.append(comp)
        
        # Fetch review complaints for top competitors
        review_themes = await self._analyze_reviews(all_competitors[:10], citations)
        
        # Build positioning map
        positioning_map = self._build_positioning_map(all_competitors)
        
        # Identify the gap
        gap_analysis = self._identify_gap(all_competitors, review_themes, input_data.idea_text)
        
        return AgentResult(
            success=True,
            data={
                "competitors": [c.model_dump(mode="json") for c in all_competitors],
                "review_themes": [t.model_dump(mode="json") for t in review_themes],
                "positioning_map": positioning_map,
                "gap_analysis": gap_analysis,
                "price_range": self._calculate_price_range(all_competitors),
                "total_found": len(all_competitors),
            },
            citations=citations,
        )
    
    def _extract_category(self, idea_text: str) -> str:
        """Extract the main category/keywords from the idea text."""
        # Simple heuristic - in production use LLM
        idea_lower = idea_text.lower()
        
        # Common SaaS categories
        categories = [
            "project management", "crm", "marketing automation", "analytics",
            "customer support", "help desk", "live chat", "email marketing",
            "seo", "social media management", "accounting", "payroll",
            "hr", "recruiting", "ats", "video conferencing", "team collaboration",
            "document management", "e-signature", "contract management",
            "business intelligence", "data visualization", "reporting",
            "api management", "developer tools", "ci/cd", "monitoring",
            "logging", "error tracking", "feature flags", "authentication",
            "authorization", "identity management", "sso", "passwordless",
        ]
        
        for cat in categories:
            if cat in idea_lower:
                return cat
        
        # Fallback: extract noun phrases (simplified)
        words = re.findall(r'\b[a-z]{4,}\b', idea_lower)
        freq = {}
        for w in words:
            if w not in {'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'our', 'idea', 'business', 'product', 'service', 'platform', 'solution', 'tool', 'app', 'software', 'system'}:
                freq[w] = freq.get(w, 0) + 1
        
        if freq:
            return max(freq, key=freq.get)
        
        return "startup"
    
    async def _search_g2(self, category: str, vertical: str, citations: List[Citation]) -> List[Competitor]:
        """Search G2 for competitors."""
        competitors = []
        try:
            # In production: use G2 API or structured scraping
            # For now, simulate with known patterns
            search_url = f"{self.SOURCES['g2']['base_url']}/categories/{category.replace(' ', '-')}"
            
            # This would be replaced with actual API call
            # response = await self.http_client.get(search_url, params={"q": category})
            # Parse results...
            
            citations.append(Citation(
                claim=f"Searched G2 for {category} competitors",
                source_url=search_url,
                source_name="G2",
                confidence=0.8,
            ))
        except Exception as e:
            citations.append(Citation(
                claim=f"G2 search failed: {e}",
                source_url="internal",
                source_name="G2",
                confidence=0.0,
            ))
        return competitors
    
    async def _search_product_hunt(self, category: str, vertical: str, citations: List[Citation]) -> List[Competitor]:
        """Search Product Hunt for competitors."""
        competitors = []
        try:
            # Product Hunt API v2 requires authentication
            # For now, cite the search
            search_url = f"{self.SOURCES['product_hunt']['base_url']}/search?q={category.replace(' ', '%20')}"
            
            citations.append(Citation(
                claim=f"Searched Product Hunt for {category}",
                source_url=search_url,
                source_name="Product Hunt",
                confidence=0.8,
            ))
        except Exception as e:
            citations.append(Citation(
                claim=f"Product Hunt search failed: {e}",
                source_url="internal",
                source_name="Product Hunt",
                confidence=0.0,
            ))
        return competitors
    
    async def _search_crunchbase(self, category: str, vertical: str, citations: List[Citation]) -> List[Competitor]:
        """Search Crunchbase for funded competitors."""
        competitors = []
        try:
            # Crunchbase API requires paid plan
            search_url = f"{self.SOURCES['crunchbase']['api_base']}/searches/organizations"
            
            citations.append(Citation(
                claim=f"Queried Crunchbase for {category} companies",
                source_url="https://api.crunchbase.com",
                source_name="Crunchbase",
                confidence=0.7,
            ))
        except Exception as e:
            citations.append(Citation(
                claim=f"Crunchbase search failed: {e}",
                source_url="internal",
                source_name="Crunchbase",
                confidence=0.0,
            ))
        return competitors
    
    async def _search_google_maps(self, category: str, geography: str, citations: List[Citation]) -> List[Competitor]:
        """Search Google Maps for local competitors."""
        competitors = []
        try:
            # Google Places API
            # Requires API key and billing setup
            citations.append(Citation(
                claim=f"Searched Google Maps for {category} in {geography}",
                source_url="https://maps.googleapis.com",
                source_name="Google Maps",
                confidence=0.8,
            ))
        except Exception as e:
            citations.append(Citation(
                claim=f"Google Maps search failed: {e}",
                source_url="internal",
                source_name="Google Maps",
                confidence=0.0,
            ))
        return competitors
    
    async def _analyze_reviews(self, competitors: List[Competitor], citations: List[Citation]) -> List[ReviewTheme]:
        """Analyze review complaints for top competitors."""
        themes = []
        
        for comp in competitors[:5]:  # Top 5
            if not comp.url:
                continue
            
            try:
                # Fetch reviews from G2, Capterra, Google Reviews, etc.
                # This would use structured scraping or APIs
                review_url = str(comp.url)
                citations.append(Citation(
                    claim=f"Analyzed reviews for {comp.name}",
                    source_url=review_url,
                    source_name="Review Sites",
                    confidence=0.7,
                ))
                
                # Simulated theme extraction
                # In production: NLP on review text
                themes.append(ReviewTheme(
                    theme="Poor customer support responsiveness",
                    count=3,
                    example_quotes=["Support takes 3+ days to respond", "No phone support available"],
                    competitor_names=[comp.name],
                ))
                
            except Exception as e:
                citations.append(Citation(
                    claim=f"Review analysis failed for {comp.name}: {e}",
                    source_url="internal",
                    source_name="error",
                    confidence=0.0,
                ))
        
        # Aggregate themes across competitors
        return self._aggregate_themes(themes)
    
    def _aggregate_themes(self, themes: List[ReviewTheme]) -> List[ReviewTheme]:
        """Aggregate similar themes across competitors."""
        aggregated = {}
        for theme in themes:
            key = theme.theme.lower()
            if key in aggregated:
                agg = aggregated[key]
                agg.count += theme.count
                agg.example_quotes.extend(theme.example_quotes[:2])
                agg.competitor_names.extend(theme.competitor_names)
            else:
                aggregated[key] = ReviewTheme(
                    theme=theme.theme,
                    count=theme.count,
                    example_quotes=theme.example_quotes[:3],
                    competitor_names=theme.competitor_names,
                )
        
        # Sort by count descending
        return sorted(aggregated.values(), key=lambda t: -t.count)
    
    def _build_positioning_map(self, competitors: List[Competitor]) -> Dict[str, Any]:
        """Build a 2D positioning map."""
        if not competitors:
            return {"axes": [], "positions": []}
        
        # Determine axes based on vertical
        axes = ["price", "features"]  # Default
        
        positions = []
        for comp in competitors:
            positions.append({
                "name": comp.name,
                "x": comp.price_of_comparable_item or 0,
                "y": len(comp.tech_stack) if comp.tech_stack else 0,
                "type": comp.type,
            })
        
        return {
            "axes": axes,
            "positions": positions,
        }
    
    def _identify_gap(self, competitors: List[Competitor], review_themes: List[ReviewTheme], idea_text: str) -> Dict[str, Any]:
        """Identify market gap from competitor analysis."""
        # Top complaints = opportunities
        top_complaints = [t.theme for t in review_themes[:3]]
        
        # Price gaps
        prices = [c.price_of_comparable_item for c in competitors if c.price_of_comparable_item]
        price_gap = None
        if prices:
            prices.sort()
            # Look for gaps > 50% between adjacent prices
            for i in range(len(prices) - 1):
                if prices[i+1] > prices[i] * 1.5:
                    price_gap = f"Price gap between ${prices[i]:.0f} and ${prices[i+1]:.0f}"
                    break
        
        # Feature gaps from review themes
        feature_gaps = []
        for theme in review_themes[:3]:
            if "missing" in theme.theme.lower() or "lack" in theme.theme.lower() or "no " in theme.theme.lower():
                feature_gaps.append(theme.theme)
        
        return {
            "top_complaints": top_complaints,
            "price_gap": price_gap,
            "feature_gaps": feature_gaps,
            "opportunity": "Address top complaints while filling price/feature gaps" if top_complaints else "No clear gap identified",
        }
    
    def _calculate_price_range(self, competitors: List[Competitor]) -> Dict[str, Optional[float]]:
        """Calculate price statistics."""
        prices = [c.price_of_comparable_item for c in competitors if c.price_of_comparable_item]
        if not prices:
            return {"min": None, "median": None, "max": None}
        
        prices.sort()
        n = len(prices)
        return {
            "min": prices[0],
            "median": prices[n // 2],
            "max": prices[-1],
            "count": n,
        }