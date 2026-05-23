# StudyPal Pro

A full-stack AI-powered document Q&A application.

## Tech Stack
- **Frontend:** Angular + TypeScript + Bootstrap
- **Backend:** ASP.NET Core Web API + EF Core + SQL Server
- **AI Layer:** Python FastAPI + ChromaDB + sentence-transformers + Groq LLaMA
- **Auth:** JWT Authentication

## Features
- User registration and login with JWT
- Upload text documents
- Ask questions about uploaded documents
- AI answers using RAG pipeline
- Chat history saved per user per document

## How to Run

### 1. AI Layer (Python)
```bash
cd studypal-ai
pip install -r requirements.txt
uvicorn main:app --port 8000
```

### 2. Backend (ASP.NET)
```bash
cd StudyPalPro.API
dotnet run
```

### 3. Frontend (Angular)
```bash
cd studypal-frontend
npm install
ng serve
```

## Architecture
Angular → ASP.NET Core → Python FastAPI → ChromaDB + Groq LLaMA