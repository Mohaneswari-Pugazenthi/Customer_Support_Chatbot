from sentence_transformers import SentenceTransformer
from backend.config import EMBEDDING_MODEL


class EmbeddingService:
    """
    Singleton service for generating embeddings.
    The model is loaded only once during the application's lifetime.
    """

    _model = None

    def __init__(self):

        if EmbeddingService._model is None:

            print("Loading embedding model...")

            EmbeddingService._model = SentenceTransformer(
                EMBEDDING_MODEL
            )

    def embed_documents(self, texts: list[str]):

        return EmbeddingService._model.encode(
            texts,
            convert_to_numpy=True
        )

    def embed_query(self, query: str):

        return EmbeddingService._model.encode(
            query,
            convert_to_numpy=True
        )