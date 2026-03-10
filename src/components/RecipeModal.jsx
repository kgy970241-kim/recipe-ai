import { shareRecipe } from '../services/storage'
import './RecipeModal.css'

export default function RecipeModal({ recipe, onClose, onAction }) {
  if (!recipe) return null

  function openYoutube() {
    window.open(recipe.youtube_url, '_blank', 'noopener,noreferrer')
  }

  async function handleShare() {
    await shareRecipe(recipe)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        <div className="modal-header">
          <h2 className="modal-title">{recipe.name}</h2>
          {recipe.description && (
            <p className="modal-desc">{recipe.description}</p>
          )}
          <div className="modal-badges">
            {recipe.cook_time && (
              <span className="badge badge-time">⏱ {recipe.cook_time}</span>
            )}
            {recipe.servings && (
              <span className="badge badge-serving">🍽 {recipe.servings}</span>
            )}
            {recipe.difficulty && (
              <span className="badge badge-diff">{recipe.difficulty}</span>
            )}
          </div>
        </div>

        <div className="modal-section">
          <p className="modal-section-title">재료</p>
          <div className="modal-ingredients">
            {recipe.used_ingredients?.map((item, i) => (
              <span key={i} className="ing-tag ing-have">{item}</span>
            ))}
            {recipe.missing_ingredients?.map((item, i) => (
              <span key={i} className="ing-tag ing-missing">+{item} 필요</span>
            ))}
          </div>
        </div>

        <div className="modal-section">
          <p className="modal-section-title">조리 순서</p>
          <ol className="modal-steps">
            {recipe.steps?.map((step, i) => (
              <li key={i} className="modal-step">
                {step.replace(/^\d+\.\s*/, '')}
              </li>
            ))}
          </ol>
        </div>

        {recipe.tips && (
          <div className="modal-tip">
            <span>💡</span>
            <p>{recipe.tips}</p>
          </div>
        )}

        {recipe.youtube_url && (
          <button className="modal-youtube" onClick={openYoutube}>
            ▶ 유튜브에서 영상으로 보기
          </button>
        )}

        <button className="modal-share" onClick={handleShare}>
          📤 레시피 내보내기
        </button>

        {onAction && (
          <div className="modal-actions">
            <p className="modal-actions-label">이 레시피를 어떻게 할까요?</p>
            <div className="modal-action-btns">
              <button className="action-btn action-save"   onClick={() => onAction('saved')}>★ 저장</button>
              <button className="action-btn action-cooked" onClick={() => onAction('cooked')}>✓ 요리했어요</button>
              <button className="action-btn action-skip"   onClick={() => onAction('dismissed')}>나중에</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
