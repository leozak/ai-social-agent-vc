from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from typing import Optional
from app.models.schemas import AnalysisResult
from app.services.llm import llm

parser = PydanticOutputParser(pydantic_object=AnalysisResult)

async def analyze_content(content: str, language: Optional[str] = "pt") -> AnalysisResult:
    lang = language or "pt"
    
    if lang == "pt":
        template = """Analise o seguinte conteúdo de uma página de notícias e forneça:
1. O título da notícia/artigo
2. Um resumo do texto (2-3 frases)
3. Uma lista de 3-5 afirmações sobre as posições políticas das ideias apresentadas no texto

Conteúdo:
{content}

{format_instructions}
"""
    else:
        template = """Analyze the following news article content and provide:
1. The title of the news/article
2. A summary of the text (2-3 sentences)
3. A list of 3-5 statements about the political positions of the ideas presented in the text

Content:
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
