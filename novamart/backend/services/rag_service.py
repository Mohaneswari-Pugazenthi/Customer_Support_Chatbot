from backend.services.retriever import Retriever
from backend.services.gemini_service import GeminiService
from backend.services.memory_service import MemoryService


class RAGService:
    """
    Retrieval-Augmented Generation (RAG) Service.

    Responsibilities:
    - Retrieve relevant knowledge base documents
    - Maintain conversation history
    - Build grounded prompts
    - Generate answers using Gemini
    - Return structured responses
    """

    def __init__(self) -> None:
        self.retriever = Retriever()
        self.gemini = GeminiService()
        self.memory = MemoryService()

    def ask(self, question: str) -> dict:
        """
        Answer a customer question using Retrieval-Augmented Generation.
        """

        try:
            # Retrieve relevant documents
            results = self.retriever.search(question)

            documents = results["documents"][0]
            metadatas = results["metadatas"][0]

            # Build context
            context = "\n\n".join(documents)

            # Build structured source information
            sources = []
            seen = set()

            for document, metadata in zip(documents, metadatas):

                filename = metadata["filename"]

                if filename not in seen:

                    seen.add(filename)

                    title = (
                        filename.replace(".txt", "")
                        .replace("_", " ")
                        .title()
                    )

                    sources.append({
                        "title": title,
                        "content": document
                    })

            # Conversation history
            conversation_history = self.memory.get_history()

            if conversation_history == "No previous conversation.":
                conversation_section = ""
            else:
                conversation_section = f"""
====================================================
PREVIOUS CONVERSATION
====================================================

{conversation_history}
"""

            # Prompt
            prompt = f"""
You are NovaMart's Official AI Customer Support Assistant.

Your responsibilities:

- Answer ONLY using the provided knowledge base.
- Never invent information.
- Never use your own knowledge.
- If the answer cannot be found, reply exactly:

"I couldn't find that information in NovaMart's knowledge base."

Guidelines:

- Be professional.
- Be friendly.
- Be concise.
- Use bullet points when appropriate.
- Summarize information from multiple documents if necessary.
- Do not mention AI models or internal systems.

{conversation_section}

====================================================
KNOWLEDGE BASE
====================================================

{context}

====================================================
CUSTOMER QUESTION
====================================================

{question}

====================================================
ANSWER
====================================================
"""

            # Generate answer
            answer = self.gemini.generate_response(prompt)

            # Save conversation
            self.memory.add_message("Customer", question)
            self.memory.add_message("Assistant", answer)

            # Return response
            return {
                "success": True,
                "question": question,
                "answer": answer,
                "sources": sources
            }

        except Exception as e:

            return {
                "success": False,
                "question": question,
                "answer": f"An error occurred: {str(e)}",
                "sources": []
            }

    def clear_memory(self) -> None:
        """
        Clear conversation history.
        """
        self.memory.clear()