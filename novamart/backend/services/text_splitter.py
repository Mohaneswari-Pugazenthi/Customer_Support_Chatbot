from typing import Any

from langchain_text_splitters import RecursiveCharacterTextSplitter

from backend.config import CHUNK_SIZE, CHUNK_OVERLAP


class TextChunker:
    """Splits documents into overlapping chunks for embedding."""

    def __init__(self) -> None:
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
            separators=["\n\n", "\n", ".", " ", ""],
        )

    def split_documents(
        self,
        documents: list[dict[str, str]]
    ) -> list[dict[str, Any]]:

        chunks = []

        for document in documents:

            texts = self.splitter.split_text(document["content"])

            for chunk_id, text in enumerate(texts):

                chunks.append({
                    "filename": document["filename"],
                    "chunk_id": chunk_id,
                    "content": text,
                })

        return chunks