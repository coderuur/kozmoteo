import os
import re
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base

def _sanitize_database_url(raw: str) -> str:
    url = (raw or "").strip()
    # Eğer Neon'dan yanlışlıkla `psql 'postgresql://...'` şeklinde yapıştırıldıysa temizle
    if url.lower().startswith("psql "):
        url = url[5:].strip()
    url = url.strip("'\"")
    if not url:
        return "sqlite:///./inanc_app.db"
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)
    elif url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif url.startswith("postgresql+psycopg2://"):
        url = url.replace("postgresql+psycopg2://", "postgresql+psycopg://", 1)
    # Bazı sürümlerde channel_binding=require parametresi sorun çıkarabiliyor
    if url.startswith("postgresql+psycopg://"):
        parts = urlsplit(url)
        query_items = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True) if k.lower() != "channel_binding"]
        if not any(k.lower() == "sslmode" for k, _ in query_items):
            query_items.append(("sslmode", "require"))
        url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query_items), parts.fragment))
    return url

# PostgreSQL veya yerel SQLite desteği
SQLALCHEMY_DATABASE_URL = _sanitize_database_url(os.environ.get("DATABASE_URL", "sqlite:///./inanc_app.db"))

if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL,
        pool_pre_ping=True,
        pool_recycle=300,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
