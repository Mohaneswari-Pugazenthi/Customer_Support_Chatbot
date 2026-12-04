from backend.config import TOP_K
from backend.services.chroma_service import ChromaService
from backend.services.embedding_service import EmbeddingService


class Retriever:

    def __init__(self):

        self.vector_db = ChromaService()

        self.embedding_service = EmbeddingService()

    def search(
        self,
        query: str,
        top_k: int = TOP_K
    ):

        query_embedding = self.embedding_service.embed_query(
            query
        )

        results = self.vector_db.get_collection().query(

            query_embeddings=[
                query_embedding.tolist()
            ],

            n_results=top_k

        )

        return results