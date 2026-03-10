import './FilterPanel.css'

const OPTIONS = {
  dietType: ['한식', '중식', '일식', '양식'],
  cookTime: ['제한없음', '15분 이내', '30분 이내', '60분 이내'],
  difficulty: ['제한없음', '쉬움', '보통', '어려움'],
}

const LABELS = { dietType: '식단', cookTime: '조리 시간', difficulty: '난이도' }

export default function FilterPanel({ filters, onChange }) {
  function set(key, value) {
    // 식단은 이미 선택된 것 누르면 해제, 시간/난이도는 '제한없음' → ''
    if (key === 'dietType') {
      onChange({ ...filters, [key]: filters[key] === value ? '' : value })
    } else {
      onChange({ ...filters, [key]: value === '제한없음' ? '' : value })
    }
  }

  function active(key, value) {
    if (key === 'dietType') return filters[key] === value
    return (filters[key] ?? '') === (value === '제한없음' ? '' : value)
  }

  return (
    <div className="filter-panel">
      <p className="filter-title">조건 설정 <span>(선택)</span></p>
      {Object.entries(OPTIONS).map(([key, opts]) => (
        <div className="filter-row" key={key}>
          <span className="filter-label">{LABELS[key]}</span>
          <div className="filter-pills">
            {opts.map((opt) => (
              <button
                key={opt}
                className={`pill ${active(key, opt) ? 'active' : ''}`}
                onClick={() => set(key, opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
