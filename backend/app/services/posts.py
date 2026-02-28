from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from typing import Optional, List
from pydantic import BaseModel
from app.services.llm import llm

class Post(BaseModel):
    category: str
    content: str

class PostsResponse(BaseModel):
    posts: List[Post]

parser = PydanticOutputParser(pydantic_object=PostsResponse)

async def generate_posts(
    title: str, 
    summary: str, 
    political_positions: List[str], 
    quiz_answers: List[dict],
    language: Optional[str] = "pt"
) -> PostsResponse:
    lang = language or "pt"
    
    answers_text = "\n".join([f"- {a['question']}: {a['answer']}" for a in quiz_answers])
    
    if lang == "pt":
        template = """Com base nas informações abaixo, crie 12 posts para Twitter (3 para cada categoria).

O usuário respondeu um questionário sobre suas posições políticas em relação ao conteúdo:
{answers_text}

Informações do artigo:
- Título: {title}
- Resumo: {summary}
- Posições políticas do artigo: {political_positions}

Crie posts para as seguintes categorias (3 cada):
1. Jornalístico: Posts que citam informações do artigo de forma objetiva
2. Reflexivo: Posts que apresentam uma reflexão sobre o tema
3. Neutro: Posts apresentando o problema sem posicionamento político
4. Militante: Posts apresentando um posicionamento político relacionado aos temas

Cada post deve ter no máximo 280 caracteres. Forneça a categoria e o conteúdo de cada post.

{format_instructions}
"""
    else:
        template = """Based on the information below, create 12 Twitter posts (3 for each category).

The user answered a questionnaire about their political positions regarding the content:
{answers_text}

Article information:
- Title: {title}
- Summary: {summary}
- Political positions of the article: {political_positions}

Create posts for the following categories (3 each):
1. Journalistic: Posts that cite information from the article objectively
2. Reflective: Posts that present a reflection on the theme
3. Neutral: Posts presenting the problem without political stance
4. Militant: Posts presenting a political stance related to the themes

Each post must have a maximum of 280 characters. Provide the category and content of each post.

{format_instructions}
"""
    
    prompt = PromptTemplate(
        template=template,
        input_variables=["answers_text", "title", "summary", "political_positions"],
        partial_variables={"format_instructions": parser.get_format_instructions()}
    )
    
    political_positions_str = ", ".join(political_positions)
    
    chain = prompt | llm
    raw_response = await chain.ainvoke({
        "answers_text": answers_text,
        "title": title,
        "summary": summary,
        "political_positions": political_positions_str
    })
    
    response_content = raw_response.content if hasattr(raw_response, 'content') else str(raw_response)
    print(f"LLM Response: {response_content[:500]}...")
    
    try:
        result = parser.parse(response_content)
        return result
    except Exception as e:
        print(f"Parse error: {e}")
        
        posts_list = []
        import json
        import re
        
        try:
            json_match = re.search(r'\{[\s\S]*\}', response_content)
            if json_match:
                data = json.loads(json_match.group())
                if 'posts' in data:
                    for p in data['posts']:
                        posts_list.append(Post(
                            category=p.get('category', 'unknown'), 
                            content=p.get('content', '')
                        ))
        except Exception as json_err:
            print(f"JSON parse error: {json_err}")
        
        if not posts_list:
            lines = response_content.split('\n')
            current_category = 'unknown'
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                lower_line = line.lower()
                if 'jornalis' in lower_line or 'journalistic' in lower_line:
                    current_category = 'journalistic'
                elif 'reflexiv' in lower_line or 'reflective' in lower_line:
                    current_category = 'reflective'
                elif 'neutr' in lower_line or 'neutral' in lower_line:
                    current_category = 'neutral'
                elif 'milit' in lower_line or 'militant' in lower_line:
                    current_category = 'militant'
                elif line.startswith('-') or line[0].isdigit():
                    content = line.lstrip('-0123456789. )').strip()
                    if content and len(content) > 10:
                        posts_list.append(Post(category=current_category, content=content[:280]))
        
        return PostsResponse(posts=posts_list)
