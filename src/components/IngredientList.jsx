import { useState } from 'react'
import './IngredientList.css'

const CONFIDENCE = {
  high: { label: '인식 정확도 높음', cls: 'conf-high' },
  medium: { label: '인식 정확도 보통', cls: 'conf-medium' },
  low: { label: '인식 정확도 낮음', cls: 'conf-low' },
}

export default function IngredientList({ ingredients, confidence, onChange }) {
  const [input, setInput] = useState('')
  const conf = CONFIDENCE[confidence] ?? CONFIDENCE.medium

  function remove(index) {
    onChange(ingredients.filter((_, i) => i !== index))
  }

  function add() {
    const trimmed = input.trim()
    if (!trimmed || ingredients.includes(trimmed)) return
    onChange([...ingredients, trimmed])
    setInput('')
  }

  return (
    <div className="ingredient-list">
      <div className="list-header">
        <h2>인식된 식재료 <span className="count">{ingredients.length}개</span></h2>
        <span className={`confidence ${conf.cls}`}>{conf.label}</span>
      </div>

      {ingredients.length === 0 ? (
        <p className="empty-msg">식재료를 인식하지 못했습니다.<br />아래에서 직접 추가해주세요.</p>
      ) : (
        <div className="tags">
          {ingredients.map((item, i) => (
            <span key={i} className="tag">
              {item}
              <button className="tag-remove" onClick={() => remove(i)} title="삭제">×</button>
            </span>
          ))}
        </div>
      )}

      <div className="add-row">
        <input
          type="text"
          className="add-input"
          placeholder="재료 직접 추가..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button className="add-btn" onClick={add}>추가</button>
      </div>
    </div>
  )
}
