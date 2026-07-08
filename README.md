# Gemini RAG Q&A Chatbot

A full-stack question-answer chatbot using:

- React + Vite + Tailwind for the frontend
- FastAPI for the backend API
- LangChain + Gemini for retrieval augmented generation (RAG)
- In-memory vector search backed by Gemini embeddings

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── rag.py
│   ├── data/
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
└── package.json
```

## Setup

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and add your Gemini API key:

```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

You can also use `GEMINI_API_KEY`; the backend maps it to `GOOGLE_API_KEY`.

The default chat model is `gemini-2.5-flash`. If that model is busy, the backend
retries and then falls back to the comma-separated models in
`GEMINI_FALLBACK_MODELS`.

### 2. Frontend

```powershell
cd ../frontend
npm install
```

## Run

Start the backend:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --port 8000
```

Start the frontend in another terminal:

```powershell
cd frontend
npm run dev
```

Open the Vite URL, usually:

[http://localhost:5173](http://localhost:5173)

## Add Knowledge

Use either option:

- Put `.txt`, `.md`, or `.pdf` files into `backend/data`, then restart the backend.
- Upload or paste documents from the frontend while the app is running.

Uploaded/pasted documents are saved under `backend/data/user_docs` and indexed immediately.

## Useful Scripts

From the project root:

```powershell
npm install
npm run dev
```

The root `dev` script runs both backend and frontend together, after you have installed backend Python packages and frontend npm packages.
