from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from typing import Optional
from app.models.schemas import QuizQuestion, QuizResponse
from app.services.llm import llm

parser = PydanticOutputParser(pydantic_object=QuizResponse)

async def generate_quiz(content: str, language: Optional[str] = "pt") -> QuizResponse:
    lang = language or "pt"
    
    if lang == "pt":
        template = """Com base no conteúdo do artigo abaixo, crie 3-5 perguntas de múltipla escolha para entender a posição política do usuário sobre os principais temas discutidos.

Para cada pergunta, forneça:
- Uma pergunta clara sobre uma posição ou opinião política
- 3-4 opções de resposta (apenas rótulos de posição política, não descrições)

Conteúdo do artigo:
{content}

{format_instructions}
"""
    else:
        template = """Based on the article content below, create 3-5 multiple choice questions to understand the user's political position on the main themes discussed.

For each question, provide:
- A clear question about a political stance or opinion
- 3-4 answer options (only political position labels, not descriptions)

Article content:
{content}

{format_instructions}
"""
    
    prompt = PromptTemplate(
        template=template,
        input_variables=["content"],
        partial_variables={"format_instructions": parser.get_format_instructions()}
    )
    
    chain = prompt | llm
    raw_response = await chain.ainvoke({"content": content})
    result = parser.parse(raw_response.content)
    return result
