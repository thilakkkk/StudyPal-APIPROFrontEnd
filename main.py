from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from groq import Groq
import chromadb
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Initialize clients
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
chroma_client = chromadb.Client()

# Store collections per document
collections = {}

# ── Request Models ────────────────────────────────
class IndexRequest(BaseModel):
    document_id: int
    content: str

class AskRequest(BaseModel):
    document_id: int
    question: str

class AskResponse(BaseModel):
    answer: str

# ── Helper: chunk text ────────────────────────────
def chunk_text(text, chunk_size=300, overlap=50):
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start = end - overlap
    return chunks

# ── Index endpoint ────────────────────────────────
@app.post("/index")
async def index_document(request: IndexRequest):
    doc_id = str(request.document_id)

    # Create collection for this document
    try:
        collection = chroma_client.get_collection(f"doc_{doc_id}")
        chroma_client.delete_collection(f"doc_{doc_id}")
    except:
        pass

    collection = chroma_client.create_collection(f"doc_{doc_id}")
    collections[doc_id] = collection

    # Chunk the document
    chunks = chunk_text(request.content)

    # Embed and store
    vectors = embedding_model.encode(chunks).tolist()
    ids = [f"chunk_{i}" for i in range(len(chunks))]

    collection.add(
        ids=ids,
        embeddings=vectors,
        documents=chunks
    )

    return {
        "message": "Document indexed successfully",
        "chunks": len(chunks)
    }

# ── Ask endpoint ──────────────────────────────────
@app.post("/ask", response_model=AskResponse)
async def ask_question(request: AskRequest):
    doc_id = str(request.document_id)

    # Get collection
    try:
        collection = chroma_client.get_collection(f"doc_{doc_id}")
    except:
        return AskResponse(answer="Document not found. Please upload again.")

    # Embed question
    question_vector = embedding_model.encode([request.question]).tolist()

    # Search ChromaDB
    results = collection.query(
        query_embeddings=question_vector,
        n_results=3
    )
    chunks = results["documents"][0]
    context = "\n".join(chunks)

    # Build prompt
    prompt = f"""Answer the question based ONLY on the context below.
If the answer is not in the context, say 'I don't know.'

Context:
{context}

Question: {request.question}

Answer:"""

    # Call LLM
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ]
    )

    answer = response.choices[0].message.content
    return AskResponse(answer=answer)

# ── Health check ──────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "running"}