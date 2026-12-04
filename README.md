# NovaMart AI Customer Support

NovaMart AI Customer Support is a full-stack customer support application that combines a FastAPI backend, a React + Vite frontend, and AI-powered retrieval support for answering customer questions from a knowledge base.

## Features

- AI-powered customer support chat
- Knowledge base search and retrieval
- Ticket management
- Feedback collection
- Admin dashboard and analytics
- User authentication and role-based access
- MongoDB-backed persistence

## Tech Stack

### Backend
- Python
- FastAPI
- MongoDB via Motor
- Chroma vector database
- Google Gemini AI
- JWT authentication

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Query

## Project Structure

```text
novamart/
  backend/
    routes/
    services/
    main.py
    config.py
    database.py
  frontend/
    src/
    package.json
  data/
    knowledge_base/
```

## Prerequisites

- Python 3.10+
- Node.js 18+
- npm or pnpm
- MongoDB instance
- Google API key for Gemini

## Backend Setup

1. Open a terminal and go to the project root:

```bash
cd e:\Customer_Support_Chatbot
```

2. Create and activate a Python virtual environment:

On Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Install Python dependencies:

```bash
cd novamart
pip install -r requirements.txt
```

4. Create a backend environment file:

Create a file named `.env` inside the `novamart/backend` folder with values similar to:

```env
GOOGLE_API_KEY=your_google_api_key
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=novamart_support
JWT_SECRET=your_secret_key
JWT_EXPIRE_MINUTES=60
```

5. Start the FastAPI server:

```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- http://localhost:8000
- Swagger docs: http://localhost:8000/docs

## Frontend Setup

1. Open a second terminal and install frontend dependencies:

```bash
cd e:\Customer_Support_Chatbot\novamart\frontend
npm install
```

2. Start the frontend development server:

```bash
npm run dev
```

The frontend will be available at:
- http://localhost:5173

## Running the Full App

- Start the backend first
- Then start the frontend
- Open http://localhost:5173 in your browser

## Knowledge Base

The knowledge base content is stored under:

```text
novamart/data/knowledge_base/
```

These files are used by the retrieval pipeline to answer support questions.

## Build for Production

### Frontend build

```bash
cd novamart/frontend
npm run build
```

### Backend

You can run the backend with a production server such as:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

## Notes

- Make sure MongoDB is running before starting the backend.
- The backend expects environment variables to be configured in the `.env` file.
- If you are using Windows PowerShell, you may need to allow script execution for the virtual environment activation.

## License

This project is intended for internal or educational use unless otherwise stated.
