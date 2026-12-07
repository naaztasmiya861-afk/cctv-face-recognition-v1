import os
from contextlib import contextmanager

import psycopg
from pgvector.psycopg import register_vector

DATABASE_URL = os.getenv("DATABASE_URL", "")

@contextmanager
def connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured")
    conn = psycopg.connect(DATABASE_URL)
    try:
        register_vector(conn)
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def initialize():
    with connection() as conn:
        conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
        conn.execute("""
          CREATE TABLE IF NOT EXISTS ai_personnel (
            person_id TEXT PRIMARY KEY,
            display_name TEXT NOT NULL,
            enrollment_authorized BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        """)
        conn.execute("""
          CREATE TABLE IF NOT EXISTS face_embeddings (
            id BIGSERIAL PRIMARY KEY,
            person_id TEXT NOT NULL REFERENCES ai_personnel(person_id) ON DELETE CASCADE,
            embedding VECTOR(512) NOT NULL,
            model_name TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        """)
        conn.execute("""
          CREATE INDEX IF NOT EXISTS face_embeddings_hnsw
          ON face_embeddings USING hnsw (embedding vector_cosine_ops)
        """)
        conn.execute("""
          CREATE TABLE IF NOT EXISTS ai_cameras (
            camera_id TEXT PRIMARY KEY,
            camera_name TEXT NOT NULL,
            rtsp_url TEXT NOT NULL,
            enabled BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        """)
        conn.execute("""
          CREATE TABLE IF NOT EXISTS ai_sightings (
            id BIGSERIAL PRIMARY KEY,
            camera_id TEXT,
            camera_name TEXT,
            person_id TEXT REFERENCES ai_personnel(person_id) ON DELETE SET NULL,
            similarity REAL NOT NULL,
            occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            source_type TEXT NOT NULL,
            evidence_path TEXT
          )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS ai_sightings_time_idx ON ai_sightings (occurred_at DESC)")
