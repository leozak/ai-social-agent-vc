# AI Social Agent - Development Guidelines

## Project Overview

This project is a social media content creation tool using AI. It consists of:
- **Backend**: FastAPI with LangChain for AI processing
- **Frontend**: React + TypeScript + Vite

## Build, Lint, and Test Commands

### Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (first time)
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the backend server
uvicorn app.main:app --reload

# Run backend on specific port
uvicorn app.main:app --reload --port 8000

# View Swagger API documentation
# http://localhost:8000/docs
```

### Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npx tsc --noEmit
```

## Code Style Guidelines

### Python (Backend)

#### Imports
- Use absolute imports from the `app` package
- Order imports: standard library, third-party, local application
- Example:
  ```python
  import os
  import httpx
  from fastapi import APIRouter
  from app.services.scraper import scrape_page
  ```

#### Formatting
- Use Black for code formatting (line length: 88)
- Use isort for import sorting
- Maximum line length: 88 characters

#### Types
- Use type hints for all function parameters and return values
- Use Pydantic models for request/response schemas
- Example:
  ```python
  from typing import Optional
  
  async def analyze_content(content: str, language: Optional[str] = "pt") -> AnalysisResult:
      ...
  ```

#### Naming Conventions
- Functions: `snake_case` (e.g., `scrape_page`)
- Classes: `PascalCase` (e.g., `AnalysisResult`)
- Constants: `UPPER_SNAKE_CASE`
- Files: `snake_case.py`

#### Error Handling
- Use FastAPI's `HTTPException` for HTTP errors
- Always return proper HTTP status codes
- Catch specific exceptions, avoid bare `except`
- Example:
  ```python
  from fastapi import HTTPException
  
  @router.post("/endpoint")
  async def handler(request: Request):
      try:
          result = await process(request)
          return result
      except ValueError as e:
          raise HTTPException(status_code=400, detail=str(e))
      except Exception as e:
          raise HTTPException(status_code=500, detail="Internal server error")
  ```

#### API Design
- Use RESTful conventions
- Prefix routes with `/api`
- Use appropriate HTTP methods (GET, POST, PUT, DELETE)
- Return JSON responses with Pydantic models

### TypeScript/React (Frontend)

#### Imports
- Use relative imports for local modules
- Group imports: React/framework, third-party, local
- Example:
  ```typescript
  import { useState } from 'react'
  import axios from 'axios'
  import './App.css'
  ```

#### Formatting
- Use ESLint and Prettier (Vite default)
- Follow the existing code style in the project

#### Types
- Use TypeScript interfaces for props and data
- Avoid `any`, use proper types
- Example:
  ```typescript
  interface AnalysisResult {
    title: string
    summary: string
    political_positions: string[]
  }
  ```

#### Naming Conventions
- Components: `PascalCase` (e.g., `App.tsx`)
- Functions/variables: `camelCase`
- Files: `kebab-case` or `camelCase`

#### React Patterns
- Use functional components with hooks
- Use `useState` for local state
- Use `useEffect` for side effects
- Keep components small and focused

## Project Structure

```
ai-social-agent/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI application
│   │   ├── config.py         # Configuration settings
│   │   ├── models/
│   │   │   └── schemas.py    # Pydantic models
│   │   ├── routers/
│   │   │   └── analysis.py   # API endpoints
│   │   └── services/
│   │       ├── scraper.py    # Web scraping
│   │       ├── analyzer.py    # Content analysis
│   │       ├── quiz.py       # Quiz generation
│   │       ├── posts.py      # Social media post generation
│   │       └── llm.py        # LLM client
│   ├── .env                  # Environment variables
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main React component
│   │   ├── App.css          # Styles
│   │   ├── main.tsx        # Entry point
│   │   └── index.css       # Global styles
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── AGENTS.md               # This file
```

## Environment Variables

### Backend (.env)
```
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_MODEL=deepseek/deepseek-chat
```

### Configuration
- API keys and sensitive data go in `.env` files
- Never commit `.env` files to version control
- Use `.env.example` as a template

## API Endpoints

### Backend (FastAPI)

| Method | Endpoint           | Description                        |
|--------|-------------------|------------------------------------|
| POST   | /api/chat         | Send prompt to LLM                |
| POST   | /api/analyze      | Analyze URL content               |
| POST   | /api/follow-up    | Ask follow-up questions           |
| POST   | /api/quiz         | Generate political quiz questions  |
| POST   | /api/generate-posts | Generate social media posts     |
| GET    | /health           | Health check endpoint             |

## Development Workflow

1. **Backend Development**
   - Run `uvicorn app.main:app --reload` in backend directory
   - API available at `http://localhost:8000`
   - Swagger docs at `http://localhost:8000/docs`

2. **Frontend Development**
   - Run `npm run dev` in frontend directory
   - Frontend available at `http://localhost:5173`
   - Proxies API requests to backend

3. **Testing**
   - Use curl or Postman to test API endpoints
   - Test frontend by entering URLs in the browser

## Important Notes

- LangChain v1+ uses `langchain_core` for prompts and output parsers
- Always use async/await for I/O operations
- Handle exceptions properly with appropriate error messages
- Keep the frontend proxy configuration in sync with backend port
- The application supports multilingual (Portuguese and English)
- Posts are generated in 4 categories: Journalistic, Reflective, Neutral, Militant
