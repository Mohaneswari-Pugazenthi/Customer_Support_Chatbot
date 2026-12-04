from google import genai
from backend.config import GOOGLE_API_KEY


class GeminiService:

    def __init__(self):
        self.client = genai.Client(api_key=GOOGLE_API_KEY)

    def generate_response(self, prompt: str):

        response = self.client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return response.text