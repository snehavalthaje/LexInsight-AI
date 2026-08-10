from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config.settings import settings

# Pass connection pool parameters to handle Neon idle SSL timeouts
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Checks connection validity before executing queries
    pool_recycle=300     # Recycles connections every 5 minutes
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()