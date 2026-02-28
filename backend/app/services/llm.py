from langchain_openrouter import ChatOpenRouter
from app.config import OPENROUTER_API_KEY, OPENROUTER_MODEL

llm = ChatOpenRouter(
    model=OPENROUTER_MODEL,
    api_key=OPENROUTER_API_KEY
)
