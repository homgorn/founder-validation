"""Application configuration using Pydantic Settings."""
from functools import lru_cache
from typing import Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    APP_NAME: str = "Founder Validation Service"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/founder_validation",
        description="Primary PostgreSQL connection string",
    )
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10

    # Redis
    REDIS_URL: str = Field(
        default="redis://localhost:6379/0",
        description="Redis connection string for caching and queues",
    )

    # Clerk Auth
    CLERK_PUBLISHABLE_KEY: Optional[str] = None
    CLERK_SECRET_KEY: Optional[str] = None
    CLERK_WEBHOOK_SECRET: Optional[str] = None

    # Stripe
    STRIPE_SECRET_KEY: Optional[str] = None
    STRIPE_PUBLISHABLE_KEY: Optional[str] = None
    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    STRIPE_PRICE_FOUNDER_REPORT: Optional[str] = None
    STRIPE_PRICE_FOUNDER_5_PACK: Optional[str] = None
    STRIPE_PRICE_FOUNDER_10_PACK: Optional[str] = None
    STRIPE_PRICE_INVESTOR_PACKAGE: Optional[str] = None
    STRIPE_PRICE_CONSULTANT_SETUP: Optional[str] = None
    STRIPE_PRICE_CONSULTANT_REPORT: Optional[str] = None
    STRIPE_PRICE_PROGRAM_MONTHLY: Optional[str] = None

    # LLM Providers
    OPENAI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"
    ANTHROPIC_MODEL: str = "claude-3-5-sonnet-20241022"

    # External APIs
    CRUNCHBASE_API_KEY: Optional[str] = None
    G2_API_KEY: Optional[str] = None
    PRODUCT_HUNT_API_KEY: Optional[str] = None
    GOOGLE_MAPS_API_KEY: Optional[str] = None
    SIMILARWEB_API_KEY: Optional[str] = None
    SEMRUSH_API_KEY: Optional[str] = None
    AHREFS_API_KEY: Optional[str] = None
    STATISTA_API_KEY: Optional[str] = None
    LINKEDIN_API_KEY: Optional[str] = None
    INDEED_API_KEY: Optional[str] = None
    GLASSDOOR_API_KEY: Optional[str] = None
    THOMASNET_API_KEY: Optional[str] = None
    ALIBABA_API_KEY: Optional[str] = None
    REDDIT_CLIENT_ID: Optional[str] = None
    REDDIT_CLIENT_SECRET: Optional[str] = None
    REDDIT_USER_AGENT: str = "founder-validation/0.1"

    # Census / Government Data
    CENSUS_API_KEY: Optional[str] = None
    BLS_API_KEY: Optional[str] = None
    REGULATIONS_GOV_API_KEY: Optional[str] = None
    USPTO_API_KEY: Optional[str] = None
    SEC_API_KEY: Optional[str] = None

    # Worker / Queue
    CELERY_BROKER_URL: Optional[str] = None
    CELERY_RESULT_BACKEND: Optional[str] = None
    MODAL_TOKEN_ID: Optional[str] = None
    MODAL_TOKEN_SECRET: Optional[str] = None

    # Email
    RESEND_API_KEY: Optional[str] = None
    EMAIL_FROM: str = "noreply@foundervalidation.com"

    # Storage
    R2_ACCOUNT_ID: Optional[str] = None
    R2_ACCESS_KEY_ID: Optional[str] = None
    R2_SECRET_ACCESS_KEY: Optional[str] = None
    R2_BUCKET_NAME: str = "founder-validation-reports"
    R2_PUBLIC_URL: Optional[str] = None

    # Monitoring
    SENTRY_DSN: Optional[str] = None
    LOG_LEVEL: str = "INFO"

    # Feature Flags
    ENABLE_PANEL: bool = True
    ENABLE_BENCHMARKS: bool = True
    ENABLE_WHITE_LABEL: bool = True
    ENABLE_MCP: bool = True

    # Calibration
    CALIBRATION_PUBLIC: bool = True
    DEFAULT_PANEL_SIZE: int = 50
    MAX_PANEL_SIZE: int = 500

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def database_url_sync(self) -> str:
        """Sync version for Alembic."""
        return self.DATABASE_URL.replace("+asyncpg", "")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()