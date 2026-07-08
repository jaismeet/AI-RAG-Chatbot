from __future__ import annotations

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI


SYSTEM_PROMPT = (
    "You are a focused question-answer assistant. Use the supplied "
    "RAG context first. If the context does not contain the answer, "
    "say that you could not find it in the indexed documents, then "
    "give a brief general answer only when it is safe and useful. "
    "Keep answers clear, practical, and concise."
)


def create_chain(model_name: str):
    llm = ChatGoogleGenerativeAI(
        model=model_name,
        temperature=0.2,
    )

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", SYSTEM_PROMPT),
            (
                "human",
                "Question:\n{question}\n\nRecent chat:\n{history}\n\nRAG context:\n{context}",
            ),
        ]
    )

    return prompt | llm | StrOutputParser()


def is_retryable_gemini_error(exc: Exception) -> bool:
    status_code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    text = str(exc).lower()
    return (
        status_code in {429, 500, 502, 503, 504}
        or "503 unavailable" in text
        or "high demand" in text
        or "rate limit" in text
        or "resource exhausted" in text
    )
