from collections import deque


class MemoryService:
    """
    Stores the recent conversation history.
    """

    def __init__(self, max_messages: int = 10):
        self.history = deque(maxlen=max_messages)

    def add_message(self, role: str, message: str):

        self.history.append({
            "role": role,
            "message": message
        })

    def get_history(self) -> str:

        if not self.history:
            return "No previous conversation."

        conversation = []

        for item in self.history:
            conversation.append(
                f"{item['role']}: {item['message']}"
            )

        return "\n".join(conversation)

    def clear(self):

        self.history.clear()