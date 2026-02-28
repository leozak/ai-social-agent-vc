import { useState } from 'react'
import axios from 'axios'
import './App.css'

interface AnalysisResult {
  title: string
  summary: string
  political_positions: string[]
}

interface QuizQuestion {
  question: string
  options: string[]
}

interface Post {
  category: string
  content: string
}

type Language = 'pt' | 'en'

const translations = {
  pt: {
    title: 'AI Social Agent',
    subtitle: 'Analise artigos de notícias e extraia informações importantes',
    placeholder: 'Cole a URL do artigo aqui...',
    analyze: 'Analisar',
    analyzing: 'Analisando...',
    analysisComplete: 'Análise Completa',
    titleLabel: 'Título',
    summary: 'Resumo',
    politicalPositions: 'Posições Políticas',
    yourPosition: 'Sua Posição',
    generatingQuestions: 'Gerando perguntas...',
    askQuestion: 'Faça uma pergunta sobre o artigo...',
    error: 'Erro',
    quizTitle: 'Questão',
    generatePosts: 'Gerar Posts para Twitter',
    generatingPosts: 'Gerando posts...',
    journalistic: 'Jornalístico',
    reflective: 'Reflexivo',
    neutral: 'Neutro',
    militant: 'Militante',
    postsGenerated: 'Posts Gerados',
    copyPost: 'Copiar',
    copied: 'Copiado!',
  },
  en: {
    title: 'AI Social Agent',
    subtitle: 'Analyze news articles and extract key information',
    placeholder: 'Paste article URL here...',
    analyze: 'Analyze',
    analyzing: 'Analyzing...',
    analysisComplete: 'Analysis Complete',
    titleLabel: 'Title',
    summary: 'Summary',
    politicalPositions: 'Political Positions',
    yourPosition: 'Your Position',
    generatingQuestions: 'Generating questions...',
    askQuestion: 'Ask something about this article...',
    error: 'Error',
    quizTitle: 'Question',
    generatePosts: 'Generate Twitter Posts',
    generatingPosts: 'Generating posts...',
    journalistic: 'Journalistic',
    reflective: 'Reflective',
    neutral: 'Neutral',
    militant: 'Militant',
    postsGenerated: 'Generated Posts',
    copyPost: 'Copy',
    copied: 'Copied!',
  }
}

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')
  const [language, setLanguage] = useState<Language>('pt')
  
  const [followUpQuestion, setFollowUpQuestion] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)
  const [followUpResponse, setFollowUpResponse] = useState('')

  const [quizLoading, setQuizLoading] = useState(false)
  const [quiz, setQuiz] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<Record<number, number>>({})

  const [postsLoading, setPostsLoading] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const t = translations[language]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) return

    setLoading(true)
    setError('')
    setResult(null)
    setFollowUpResponse('')
    setQuiz([])
    setAnswers({})
    setPosts([])

    try {
      const response = await axios.post('/api/analyze', { url, language })
      setResult(response.data)
      
      setQuizLoading(true)
      try {
        const quizResponse = await axios.post('/api/quiz', { url, language })
        setQuiz(quizResponse.data.questions)
      } catch {
        // Quiz is optional, ignore errors
      } finally {
        setQuizLoading(false)
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || err.message)
      } else {
        setError('An error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!followUpQuestion.trim() || !result) return

    setFollowUpLoading(true)
    setFollowUpResponse('')

    try {
      const content = `Title: ${result.title}\n\nSummary: ${result.summary}\n\nPolitical Positions: ${result.political_positions.join(', ')}`
      const response = await axios.post('/api/follow-up', {
        content,
        question: followUpQuestion,
        language
      })
      setFollowUpResponse(response.data.response)
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setFollowUpResponse(err.response?.data?.detail || err.message)
      } else {
        setFollowUpResponse('An error occurred')
      }
    } finally {
      setFollowUpLoading(false)
    }
  }

  const handleGeneratePosts = async () => {
    if (!result || Object.keys(answers).length === 0) return

    setPostsLoading(true)
    setPosts([])

    try {
      const quizAnswers = quiz.map((q, qIndex) => ({
        question: q.question,
        answer: q.options[answers[qIndex]] || ''
      }))

      const response = await axios.post('/api/generate-posts', {
        title: result.title,
        summary: result.summary,
        political_positions: result.political_positions,
        quiz_answers: quizAnswers,
        language
      })
      console.log('Posts response:', response.data)
      console.log('All posts categories:', response.data.posts.map((p: Post) => p.category))
      setPosts(response.data.posts || [])
    } catch (err: unknown) {
      console.error('Generate posts error:', err)
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || err.message)
      } else {
        setError('An error occurred')
      }
    } finally {
      setPostsLoading(false)
    }
  }

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }))
  }

  const handleCopy = async (post: string, index: number) => {
    await navigator.clipboard.writeText(post)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const getCategoryLabel = (category: string) => {
    const map: Record<string, keyof typeof t> = {
      'journalistic': 'journalistic',
      'jornalistico': 'journalistic',
      'reflective': 'reflective',
      'reflexivo': 'reflective',
      'neutral': 'neutral',
      'neutro': 'neutral',
      'militant': 'militant',
      'militante': 'militant'
    }
    const key = map[category.toLowerCase()] || 'journalistic'
    return t[key] || t.journalistic
  }

  return (
    <div className="container">
      <header className="header">
        <div className="language-selector">
          <button
            className={`lang-btn ${language === 'pt' ? 'active' : ''}`}
            onClick={() => setLanguage('pt')}
          >
            PT
          </button>
          <button
            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            EN
          </button>
        </div>
        <h1>{t.title}</h1>
        <p className="subtitle">{t.subtitle}</p>
      </header>

      <form onSubmit={handleSubmit} className="url-form">
        <div className="input-wrapper">
          <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t.placeholder}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="analyze-btn">
          {loading ? (
            <>
              <span className="spinner"></span>
              {t.analyzing}
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              {t.analyze}
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="error-card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <div>
            <h4>{t.error}</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {result && (
        <>
          <div className="result-card">
            <div className="result-header">
              <div className="result-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="result-badge">{t.analysisComplete}</span>
            </div>

            <div className="result-section">
              <div className="section-header">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <h3>{t.titleLabel}</h3>
              </div>
              <p className="result-title">{result.title}</p>
            </div>

            <div className="divider"></div>

            <div className="result-section">
              <div className="section-header">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                <h3>{t.summary}</h3>
              </div>
              <p className="result-summary">{result.summary}</p>
            </div>

            <div className="divider"></div>

            <div className="result-section">
              <div className="section-header">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <h3>{t.politicalPositions}</h3>
              </div>
              <ul className="positions-list">
                {result.political_positions.map((position, index) => (
                  <li key={index}>
                    <span className="position-number">{index + 1}</span>
                    <span className="position-text">{position}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {(quiz.length > 0 || quizLoading) && (
            <div className="quiz-card">
              <div className="result-header">
                <div className="result-icon quiz-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <span className="result-badge">{t.yourPosition}</span>
              </div>

              <div className="quiz-content">
                {quizLoading ? (
                  <div className="quiz-loading">
                    <span className="spinner"></span>
                    <p>{t.generatingQuestions}</p>
                  </div>
                ) : (
                  <>
                    {quiz.map((q, qIndex) => (
                      <div key={qIndex} className="quiz-question">
                        <p className="question-text">{t.quizTitle} {qIndex + 1}: {q.question}</p>
                        <div className="options-list">
                          {q.options.map((option, oIndex) => (
                            <button
                              key={oIndex}
                              className={`option-btn ${answers[qIndex] === oIndex ? 'selected' : ''}`}
                              onClick={() => handleAnswerSelect(qIndex, oIndex)}
                              type="button"
                            >
                              <span className="option-indicator"></span>
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    
                    <button 
                      className="generate-posts-btn"
                      onClick={handleGeneratePosts}
                      disabled={postsLoading || Object.keys(answers).length === 0}
                    >
                      {postsLoading ? (
                        <>
                          <span className="spinner"></span>
                          {t.generatingPosts}
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                          </svg>
                          {t.generatePosts}
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {posts.length > 0 && (
            <div className="posts-card">
              <div className="result-header">
                <div className="result-icon posts-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
                  </svg>
                </div>
                <span className="result-badge">{t.postsGenerated}</span>
              </div>

              <div className="posts-container">
                {['journalistic', 'reflective', 'neutral', 'militant'].map((category) => {
                  const categoryPosts = posts.filter(p => {
                    const cat = p.category.toLowerCase()
                    if (category === 'journalistic') return cat.includes('jornalis') || cat.includes('journal')
                    if (category === 'reflective') return cat.includes('reflex') || cat.includes('reflect')
                    if (category === 'neutral') return cat.includes('neutr') || cat.includes('neutral')
                    if (category === 'militant') return cat.includes('milit') || cat.includes('militant')
                    return false
                  }).slice(0, 3)
                  if (categoryPosts.length === 0) return null
                  return (
                    <div key={category} className="category-row">
                      <h3 className={`category-title ${category}`}>
                        {getCategoryLabel(category)}
                      </h3>
                      <div className="posts-row">
                        {categoryPosts.map((post, index) => {
                          const originalIndex = posts.indexOf(post)
                          return (
                            <div key={index} className="twitter-post">
                              <div className="post-header">
                                <div className="post-avatar">
                                  <svg viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                                  </svg>
                                </div>
                                <div className="post-user">
                                  <span className="user-name">AI Agent</span>
                                  <span className="user-handle">@aiagent</span>
                                </div>
                              </div>
                              <p className="post-text">{post.content}</p>
                              <div className="post-footer">
                                <button 
                                  className="copy-btn"
                                  onClick={() => handleCopy(post.content, originalIndex)}
                                >
                                  {copiedIndex === originalIndex ? t.copied : t.copyPost}
                                </button>
                                <span className="char-count">{post.content.length}/280</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}

                {(() => {
                  const categorizedCategories = ['journalistic', 'reflective', 'neutral', 'militant']
                  const uncategorizedPosts = posts.filter(p => {
                    const cat = p.category.toLowerCase()
                    return !categorizedCategories.some(c => 
                      cat.includes(c.substring(0, 4))
                    )
                  })
                  if (uncategorizedPosts.length === 0) return null
                  return (
                    <div className="category-row">
                      <h3 className="category-title" style={{ color: '#9ca3af', borderColor: '#9ca3af' }}>
                        Other
                      </h3>
                      <div className="posts-row">
                        {uncategorizedPosts.slice(0, 3).map((post, index) => {
                          const originalIndex = posts.indexOf(post)
                          return (
                            <div key={index} className="twitter-post">
                              <div className="post-header">
                                <div className="post-avatar">
                                  <svg viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                                  </svg>
                                </div>
                                <div className="post-user">
                                  <span className="user-name">AI Agent</span>
                                  <span className="user-handle">@aiagent</span>
                                </div>
                              </div>
                              <p className="post-text">{post.content}</p>
                              <div className="post-footer">
                                <button 
                                  className="copy-btn"
                                  onClick={() => handleCopy(post.content, originalIndex)}
                                >
                                  {copiedIndex === originalIndex ? t.copied : t.copyPost}
                                </button>
                                <span className="char-count">{post.content.length}/280</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })()}
              </div>
            </div>
          )}

          {followUpResponse && (
            <div className="follow-up-response">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <p>{followUpResponse}</p>
            </div>
          )}

          <div className="floating-follow-up">
            <form onSubmit={handleFollowUp} className="follow-up-form">
              <input
                type="text"
                value={followUpQuestion}
                onChange={(e) => setFollowUpQuestion(e.target.value)}
                placeholder={t.askQuestion}
                disabled={followUpLoading}
              />
              <button type="submit" disabled={followUpLoading || !followUpQuestion.trim()}>
                {followUpLoading ? (
                  <span className="spinner"></span>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                )}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}

export default App
