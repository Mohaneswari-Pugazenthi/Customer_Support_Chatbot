from backend.services.document_loader import DocumentLoader
from backend.services.text_splitter import TextChunker
from backend.services.chroma_service import ChromaService


class RAGPipeline:

    def __init__(self):

        self.loader = DocumentLoader()

        self.chunker = TextChunker()

        self.vector_db = ChromaService()

    def build_vector_database(self):

        print("Loading documents...")

        documents = self.loader.load_documents()

        print(f"{len(documents)} documents loaded.")

        print("Splitting documents...")

        chunks = self.chunker.split_documents(documents)

        print(f"{len(chunks)} chunks created.")

        print("Storing vectors...")

        self.vector_db.add_chunks(chunks)

        print("Knowledge base successfully indexed.")