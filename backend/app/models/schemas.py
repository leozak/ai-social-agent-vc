from pydantic import BaseModel
from typing import List, Optional

class AnalyzeRequest(BaseModel):
    url: str
    language: Optional[str] = "pt"

class AnalysisResult(BaseModel):
    title: str
    summary: str
    political_positions: List[str]

class QuizQuestion(BaseModel):
    question: str
    options: List[str]

class QuizResponse(BaseModel):
    questions: List[QuizQuestion]

class FollowUpRequest(BaseModel):
    content: str
    question: str
    language: Optional[str] = "pt"

class QuizGenerateRequest(BaseModel):
    url: str
    language: Optional[str] = "pt"
