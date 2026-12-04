#!/usr/bin/env bash
set -e
# The app uses paths relative to novamart/ (data/knowledge_base, chroma_db)
cd /app/novamart

# chroma_db is not in git, so build the vector index on first start
if [ ! -f chroma_db/chroma.sqlite3 ]; then
  echo "[start] Building vector index from data/knowledge_base ..."
  python -c "from backend.services.rag_pipeline import RAGPipeline; RAGPipeline().build_vector_database()"
fi

exec uvicorn backend.main:app --host 0.0.0.0 --port "${PORT:-7860}"
