import { useState, useEffect } from 'react'
import ImageUploader from './components/ImageUploader'
import IngredientList from './components/IngredientList'
import FilterPanel from './components/FilterPanel'
import RecipeList from './components/RecipeList'
import RecipeModal from './components/RecipeModal'
import ProfileSetup from './components/ProfileSetup'
import HistoryTab from './components/HistoryTab'
import { recognizeIngredients } from './services/recognizer'
import { generateRecipes } from './services/recipeGenerator'
import { getProfile, loginProfile, logoutProfile, addSession, generateThumbnail } from './services/storage'
import './App.css'

const DEFAULT_FILTERS = { dietType: '', cookTime: '', difficulty: '' }

export default function App() {
  // ── 프로필 & 탭 ─────────────────────────────────
  const [profile, setProfile] = useState(undefined)
  const [prevProfile, setPrevProfile] = useState(null)   // 전환 취소용
  const [tab, setTab] = useState('main')
  const [historyKey, setHistoryKey] = useState(0)   // 히스토리 강제 리마운트용

  useEffect(() => { setProfile(getProfile()) }, [])

  function handleProfileComplete(p, isNew = false) {
    setPrevProfile(null)
    setProfile(p)
    if (!isNew) {
      setTab('history')
      setHistoryKey((k) => k + 1)
    }
  }

  function handleLogout() {
    setPrevProfile(profile)   // 현재 프로필 기억
    logoutProfile()
    setProfile(null)
    handleReset()
  }

  function handleCancelSwitch() {
    if (prevProfile) {
      loginProfile(prevProfile.id)
      setProfile(prevProfile)
      setPrevProfile(null)
    }
  }

  // ── 입력 모드 (이미지 / 텍스트) ─────────────────
  const [inputMode, setInputMode] = useState('image')   // 'image' | 'text'
  const [textInput, setTextInput] = useState('')
  const [textIngredients, setTextIngredients] = useState([])

  function addTextIngredient() {
    const t = textInput.trim()
    if (!t || textIngredients.includes(t)) return
    setTextIngredients((p) => [...p, t])
    setTextInput('')
  }

  function handleTextProceed() {
    if (textIngredients.length === 0) return
    setResult({
      ingredients: textIngredients,
      confidence: 'high',
      raw_response: '직접 입력',
      timestamp: new Date().toISOString(),
      image_hash: null,
    })
    setImage(null)
    setPhase('done')
  }

  // ── Step 1 & 2 상태 ─────────────────────────────
  const [phase, setPhase] = useState('upload')
  const [image, setImage] = useState(null)
  const [result, setResult] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [recipeResult, setRecipeResult] = useState(null)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [error, setError] = useState(null)

  function handleImageSelect(base64) { setImage(base64); setPhase('preview') }

  async function handleAnalyze() {
    setPhase('analyzing')
    setError(null)
    try {
      const data = await recognizeIngredients(image)
      setResult(data)
      setPhase('done')
    } catch (e) { setError(e.message); setPhase('error') }
  }

  async function handleGenerate() {
    setPhase('generating')
    setError(null)
    try {
      const data = await generateRecipes(result.ingredients, filters)
      setRecipeResult(data)
      setPhase('recipes')
    } catch (e) { setError(e.message); setPhase('error') }
  }

  // ── 히스토리 저장 ────────────────────────────────
  async function handleAction(action) {
    const thumbnail = image ? await generateThumbnail(image) : null
    addSession({
      id: crypto.randomUUID(),
      user_id: profile?.id,
      timestamp: new Date().toISOString(),
      step1: {
        image_thumbnail: thumbnail,
        ingredients: result?.ingredients || [],
        confidence: result?.confidence || 'high',
      },
      step2: {
        selected_recipe: selectedRecipe
          ? { name: selectedRecipe.name, cook_time: selectedRecipe.cook_time, difficulty: selectedRecipe.difficulty }
          : null,
        all_recipes: recipeResult?.recipes.map((r) => r.name) || [],
      },
      action,
    })
    setSelectedRecipe(null)
    setHistoryKey((k) => k + 1)   // 히스토리 탭 데이터 갱신
  }

  function handleReset() {
    setImage(null)
    setResult(null)
    setRecipeResult(null)
    setSelectedRecipe(null)
    setFilters(DEFAULT_FILTERS)
    setError(null)
    setPhase('upload')
    setInputMode('image')
    setTextIngredients([])
    setTextInput('')
  }

  // ── 렌더링 가드 ─────────────────────────────────
  if (profile === undefined) return null
  if (!profile) return (
    <div className="app">
      <header className="header header-center">
        <div className="header-icon">🍳</div>
        <h1>레시피 AI</h1>
      </header>
      <ProfileSetup onComplete={handleProfileComplete} onCancel={prevProfile ? handleCancelSwitch : null} />
    </div>
  )

  return (
    <div className="app">
      <header className="header">
        <div className="header-icon">🍳</div>
        <div className="header-text">
          <h1>레시피 AI</h1>
          <p>{profile.name}님, 오늘은 뭘 드실까요?</p>
        </div>
        <button className="btn-switch" onClick={handleLogout}>My Recipe</button>
      </header>

      <main className="main">

        {tab === 'history' && <HistoryTab key={historyKey} userId={profile.id} onHome={() => setTab('main')} />}

        {tab === 'main' && (
          <>
            {/* ── 업로드 화면 (이미지 / 텍스트 탭) ── */}
            {phase === 'upload' && (
              <div className="section">
                <div className="input-mode-tabs">
                  <button
                    className={`mode-tab ${inputMode === 'image' ? 'active' : ''}`}
                    onClick={() => setInputMode('image')}
                  >📷 이미지</button>
                  <button
                    className={`mode-tab ${inputMode === 'text' ? 'active' : ''}`}
                    onClick={() => setInputMode('text')}
                  >✏️ 직접 입력</button>
                </div>

                {inputMode === 'image' && (
                  <ImageUploader onImage={handleImageSelect} />
                )}

                {inputMode === 'text' && (
                  <div className="text-mode">
                    <p className="text-mode-hint">재료를 입력하고 Enter 또는 추가 버튼을 누르세요</p>
                    {textIngredients.length > 0 && (
                      <div className="text-tags">
                        {textIngredients.map((item, i) => (
                          <span key={i} className="tag">
                            {item}
                            <button className="tag-remove" onClick={() => setTextIngredients((p) => p.filter((_, j) => j !== i))}>×</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="add-row">
                      <input
                        className="add-input"
                        type="text"
                        placeholder="예: 토마토, 달걀, 간장..."
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTextIngredient()}
                      />
                      <button className="add-btn" onClick={addTextIngredient}>추가</button>
                    </div>
                    <button
                      className="btn-primary"
                      style={{ marginTop: 8 }}
                      disabled={textIngredients.length === 0}
                      onClick={handleTextProceed}
                    >
                      🍽 레시피 생성하기
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── 미리보기 ── */}
            {phase === 'preview' && (
              <div className="section">
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
                <img src={image} alt="업로드된 이미지" className="preview-img" />
                <div className="btn-group">
                  <button className="btn-secondary" onClick={handleReset}>다시 선택</button>
                  <button className="btn-primary" onClick={handleAnalyze}>🔍 식재료 분석하기</button>
                </div>
              </div>
            )}

            {/* ── 분석 중 ── */}
            {phase === 'analyzing' && (
              <div className="loading">
                <div className="spinner" />
                <p>식재료를 인식하는 중...</p>
                <p className="loading-sub">AI가 이미지를 분석하고 있어요</p>
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
              </div>
            )}

            {/* ── 재료 확인 + 필터 ── */}
            {phase === 'done' && result && (
              <div className="section">
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
                {image && <img src={image} alt="분석된 이미지" className="preview-img small" />}
                <IngredientList
                  ingredients={result.ingredients}
                  confidence={result.confidence}
                  onChange={(ingredients) => setResult({ ...result, ingredients })}
                />
                <FilterPanel filters={filters} onChange={setFilters} />
                <button className="btn-primary" onClick={handleGenerate} disabled={result.ingredients.length === 0}>
                  🍽 레시피 생성하기
                </button>
              </div>
            )}

            {/* ── 레시피 생성 중 ── */}
            {phase === 'generating' && (
              <div className="loading">
                <div className="spinner" />
                <p>레시피를 만드는 중...</p>
                <p className="loading-sub">재료에 맞는 레시피를 찾고 있어요</p>
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
              </div>
            )}

            {/* ── 레시피 결과 ── */}
            {phase === 'recipes' && recipeResult && (
              <div className="section">
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
                <RecipeList recipes={recipeResult.recipes} onSelect={setSelectedRecipe} />
                <div className="btn-group">
                  <button className="btn-secondary" onClick={() => { setRecipeResult(null); setPhase('done') }}>← 재료 수정</button>
                  <button className="btn-primary" onClick={handleGenerate}>🔄 다시 생성</button>
                </div>
              </div>
            )}

            {/* ── 에러 ── */}
            {phase === 'error' && (
              <div className="error-box">
                <button className="btn-home" onClick={handleReset}>🏠 홈으로</button>
                <p className="error-icon">⚠️</p>
                <p className="error-title">오류가 발생했습니다</p>
                <p className="error-msg">{error}</p>
                <button className="btn-primary" onClick={result ? handleGenerate : handleAnalyze}>다시 시도</button>
              </div>
            )}
          </>
        )}
      </main>

      <nav className="tab-nav">
        <button className={`tab-btn ${tab === 'main' ? 'active' : ''}`} onClick={() => setTab('main')}>
          <span className="tab-icon">🍳</span>
          <span className="tab-label">레시피</span>
        </button>
        <button className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => { setTab('history'); setHistoryKey((k) => k + 1) }}>
          <span className="tab-icon">📋</span>
          <span className="tab-label">히스토리</span>
        </button>
      </nav>

      <RecipeModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onAction={phase === 'recipes' ? handleAction : null}
      />
    </div>
  )
}
