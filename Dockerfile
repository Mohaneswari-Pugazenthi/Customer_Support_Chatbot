# Backend image (FastAPI + RAG). Frontend is deployed separately as static files.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    HF_HOME=/app/.cache/huggingface

WORKDIR /app

# CPU-only PyTorch first (the default wheel pulls ~2 GB of CUDA libraries)
COPY requirements.txt .
RUN pip install torch --index-url https://download.pytorch.org/whl/cpu \
 && pip install -r requirements.txt

COPY novamart/backend ./novamart/backend
COPY novamart/data ./novamart/data
COPY start.sh .

# Bake the embedding model into the image so startup doesn't download it
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"

RUN useradd -m -u 1000 app && chown -R app /app
USER app

EXPOSE 7860
CMD ["bash", "/app/start.sh"]
