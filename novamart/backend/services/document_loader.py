from pathlib import Path

from pypdf import PdfReader
from docx import Document as DocxDocument


class DocumentLoader:
    """
    Loads knowledge-base documents from disk for chunking/embedding.

    Originally .txt-only; extended to also read .md, .pdf, and .docx so
    files uploaded through the admin "Upload document" panel (which
    accepts PDF, DOCX, TXT, or Markdown) can be indexed by the same
    RAGPipeline without any changes to text_splitter.py or
    chroma_service.py.
    """

    SUPPORTED_EXTENSIONS = {".txt", ".md", ".pdf", ".docx"}

    def __init__(self):
        self.knowledge_base = Path("data/knowledge_base")

    def load_documents(self):

        documents = []

        if not self.knowledge_base.exists():
            return documents

        for file in sorted(self.knowledge_base.iterdir()):

            if not file.is_file() or file.suffix.lower() not in self.SUPPORTED_EXTENSIONS:
                continue

            try:
                content = self._read_file(file)
            except Exception as e:
                print(f"Skipping {file.name}: could not read file ({e})")
                continue

            if not content or not content.strip():
                print(f"Skipping {file.name}: no extractable text.")
                continue

            documents.append(
                {
                    "filename": file.name,
                    "content": content
                }
            )

        return documents

    def _read_file(self, file: Path) -> str:

        suffix = file.suffix.lower()

        if suffix in (".txt", ".md"):
            return self._read_text(file)

        if suffix == ".pdf":
            return self._read_pdf(file)

        if suffix == ".docx":
            return self._read_docx(file)

        raise ValueError(f"Unsupported extension: {suffix}")

    def _read_text(self, file: Path) -> str:

        with open(file, "r", encoding="utf-8") as f:
            return f.read()

    def _read_pdf(self, file: Path) -> str:

        reader = PdfReader(str(file))

        pages = [page.extract_text() or "" for page in reader.pages]

        return "\n\n".join(pages)

    def _read_docx(self, file: Path) -> str:

        document = DocxDocument(str(file))

        paragraphs = [p.text for p in document.paragraphs if p.text]

        return "\n".join(paragraphs)
