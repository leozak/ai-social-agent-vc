from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models.schemas import (
    AnalyzeRequest, 
    AnalysisResult, 
    QuizResponse,
    FollowUpRequest,
    QuizGenerateRequest,
    GeneratePostsRequest,
    PostsResponse
)
from app.services import scraper, analyzer, quiz, posts
from app.services.llm import llm

router = APIRouter()

class PromptRequest(BaseModel):
    prompt: str

class PromptResponse(BaseModel):
    response: str

@router.post("/chat", response_model=PromptResponse)
async def chat(request: PromptRequest):
    try:
        response = await llm.ainvoke(request.prompt)
        return PromptResponse(response=response.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze", response_model=AnalysisResult)
async def analyze_url(request: AnalyzeRequest):
    try:
        content = await scraper.scrape_page(request.url)
        result = await analyzer.analyze_content(content, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/follow-up", response_model=PromptResponse)
async def follow_up(request: FollowUpRequest):
    try:
        lang = request.language or "pt"
        lang_text = "Portuguese" if lang == "pt" else "English"
        
        prompt = f"""Based on the following article content, answer the user's question in {lang_text}.

Article content:
{request.content}

User question: {request.question}

Provide a clear and concise answer in {lang_text}."""
        response = await llm.ainvoke(prompt)
        return PromptResponse(response=response.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/quiz", response_model=QuizResponse)
async def generate_quiz(request: QuizGenerateRequest):
    try:
        content = await scraper.scrape_page(request.url)
        result = await quiz.generate_quiz(content, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-posts", response_model=PostsResponse)
async def generate_posts(request: GeneratePostsRequest):
    try:
        result = await posts.generate_posts(
            title=request.title,
            summary=request.summary,
            political_positions=request.political_positions,
            quiz_answers=[a.dict() for a in request.quiz_answers],
            language=request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
