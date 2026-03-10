import './RecipeList.css'

export default function RecipeList({ recipes, onSelect }) {
  function openYoutube(e, url) {
    e.stopPropagation()
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="recipe-list">
      <p className="recipe-list-title">추천 레시피 {recipes.length}건</p>
      {recipes.map((recipe, i) => (
        <div key={i} className="recipe-card" onClick={() => onSelect(recipe)}>
          <div className="card-header">
            <span className="card-rank">#{i + 1}</span>
            <h3 className="card-name">{recipe.name}</h3>
            <span className="card-arrow">자세히 ›</span>
          </div>

          {recipe.description && (
            <p className="card-desc">{recipe.description}</p>
          )}

          <div className="card-badges">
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

          <div className="card-ingredients">
            {recipe.used_ingredients?.map((item, j) => (
              <span key={j} className="ing-tag ing-have">{item}</span>
            ))}
            {recipe.missing_ingredients?.map((item, j) => (
              <span key={j} className="ing-tag ing-missing">+{item}</span>
            ))}
          </div>

          <div className="card-footer">
            {recipe.tips && <p className="card-tip">💡 {recipe.tips}</p>}
            {recipe.youtube_url && (
              <button
                className="btn-youtube"
                onClick={(e) => openYoutube(e, recipe.youtube_url)}
              >
                ▶ 유튜브에서 보기
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
