import { useState } from 'react'
import ImageUploader from './components/ImageUploader'
import IngredientList from './components/IngredientList'
import { recognizeIngredients } from './services/recognizer'
import './App.css'

// phase: 'upload' | 'preview' | 'analyzing' | 'done' | 'error'

export default function App() {
  const [phase, setPhase] = useState('upload')
  const [image, setImage] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleImageSelect(base64) {
    setImage(base64)
    setPhase('preview')
  }

  async function handleAnalyze() {
    setPhase('analyzing')
    setError(null)
    try {
      const data = await recognizeIngredients(image)
      setResult(data)
      setPhase('done')
    } catch (e) {
      setError(e.message)
      setPhase('error')
    }
  }

  function handleReset() {
    setImage(null)
    setResult(null)
    setError(null)
    setPhase('upload')
  }

  function handleProceed() {
    // Step 2 연동 예정
    console.log('[Step 2] 전달할 재료:', result.ingredients)
    alert(`Step 2로 전달합니다!\n재료: ${result.ingredients.join(', ')}`)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-icon">🍳</div>
        <h1>레시피 AI</h1>
        <p>식재료 사진을 올리면 레시피를 추천해드려요</p>
      </header>

      <main className="main">
        {phase === 'upload' && (
          <ImageUploader onImage={handleImageSelect} />
        )}

        {phase === 'preview' && image && (
          <div className="section">
            <img src={image} alt="업로드된 이미지" className="preview-img" />
            <div className="btn-group">
              <button className="btn-secondary" onClick={handleReset}>
                다시 선택
              </button>
              <button className="btn-primary" onClick={handleAnalyze}>
                🔍 식재료 분석하기
              </button>
            </div>
          </div>
        )}

        {phase === 'analyzing' && (
          <div className="loading">
            <div className="spinner" />
            <p>식재료를 인식하는 중...</p>
            <p className="loading-sub">AI가 이미지를 분석하고 있어요</p>
          </div>
        )}

        {phase === 'done' && result && (
          <div className="section">
            <img src={image} alt="분석된 이미지" className="preview-img small" />
            <IngredientList
              ingredients={result.ingredients}
              confidence={result.confidence}
              onChange={(ingredients) => setResult({ ...result, ingredients })}
            />
            <div className="btn-group">
              <button className="btn-secondary" onClick={handleReset}>
                다시 찍기
              </button>
              <button
                className="btn-primary"
                onClick={handleProceed}
                disabled={result.ingredients.length === 0}
              >
                레시피 추천받기 →
              </button>
            </div>
          </div>
        )}

        {phase === 'error' && (
          <div className="error-box">
            <p className="error-icon">⚠️</p>
            <p className="error-title">분석에 실패했습니다</p>
            <p className="error-msg">{error}</p>
            <div className="btn-group">
              <button className="btn-secondary" onClick={handleReset}>
                처음으로
              </button>
              <button className="btn-primary" onClick={handleAnalyze}>
                다시 시도
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
