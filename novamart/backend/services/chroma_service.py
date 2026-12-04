import chromadb

from backend.config import (
    CHROMA_DB_PATH,
    COLLECTION_NAME
)
from backend.services.embedding_service import EmbeddingService


class ChromaService:
    """Handles vector storage and retrieval using ChromaDB."""

    def __init__(self):

        self.client = chromadb.PersistentClient(
            path=CHROMA_DB_PATH
        )

        self.embedding_service = EmbeddingService()

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME
        )

    def add_chunks(self, chunks: list[dict]) -> None:
        """
        Store document chunks in ChromaDB.
        """

        # Remove old vectors to avoid duplicates
        try:
            self.client.delete_collection(COLLECTION_NAME)
        except Exception:
            pass

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME
        )

        documents = [chunk["content"] for chunk in chunks]

        ids = [
            f"{chunk['filename']}_{chunk['chunk_id']}"
            for chunk in chunks
        ]

        metadatas = [
            {
                "filename": chunk["filename"],
                "chunk_id": chunk["chunk_id"]
            }
            for chunk in chunks
        ]

        # Batch embedding (much faster)
        embeddings = self.embedding_service.embed_documents(
            documents
        )

        self.collection.add(
            ids=ids,
            documents=documents,
            embeddings=embeddings.tolist(),
            metadatas=metadatas
        )

   
    def get_collection(self):
        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME
        )
        return self.collection