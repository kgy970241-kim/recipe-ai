import { useState, useMemo } from 'react'
import { getSessions, deleteSession, shareRecipe } from '../services/storage'
import './HistoryTab.css'


// ── 포맷 유틸 ────────────────────────────────────
function fmtDate(iso) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  }).format(new Date(iso))
}

function fmtTime(iso) {
  return new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

const ACTION_LABEL = { saved: '★ 저장됨', cooked: '✓ 요리함', dismissed: '건너뜀' }
const ACTION_CLS   = { saved: 'ab-saved', cooked: 'ab-cooked', dismissed: 'ab-dismissed' }

// ── 레시피 상세 모달 (히스토리용) ────────────────
function HistoryRecipeModal({ session, onClose, onDelete }) {
  const recipe = session?.step2?.selected_recipe
  if (!session) return null

  async function handleShare() {
    if (recipe) await shareRecipe(recipe)
  }

  function handleDelete() {
    if (window.confirm('이 기록을 삭제할까요?')) {
      deleteSession(session.id)
      onDelete()
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        {recipe ? (
          <>
            <div className="modal-header">
              <h2 className="modal-title">{recipe.name}</h2>
              {recipe.description && <p className="modal-desc">{recipe.description}</p>}
              <div className="modal-badges">
                {recipe.cook_time  && <span className="badge badge-time">⏱ {recipe.cook_time}</span>}
                {recipe.servings   && <span className="badge badge-serving">🍽 {recipe.servings}</span>}
                {recipe.difficulty && <span className="badge badge-diff">{recipe.difficulty}</span>}
              </div>
            </div>

            {(recipe.used_ingredients?.length > 0 || recipe.missing_ingredients?.length > 0) && (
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
            )}

            {recipe.steps?.length > 0 && (
              <div className="modal-section">
                <p className="modal-section-title">조리 순서</p>
                <ol className="modal-steps">
                  {recipe.steps.map((step, i) => (
                    <li key={i} className="modal-step">
                      {step.replace(/^\d+\.\s*/, '')}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {recipe.tips && (
              <div className="modal-tip"><span>💡</span><p>{recipe.tips}</p></div>
            )}

            {recipe.youtube_url && (
              <button className="modal-youtube" onClick={() => window.open(recipe.youtube_url, '_blank', 'noopener,noreferrer')}>
                ▶ 유튜브에서 영상으로 보기
              </button>
            )}

            <button className="modal-share" onClick={handleShare}>📤 레시피 내보내기</button>
          </>
        ) : (
          <div style={{ padding: '20px 0', textAlign: 'center' }}>
            <p style={{ fontSize: 14, color: '#888', marginBottom: 8 }}>저장된 레시피 상세 정보가 없습니다.</p>
            <p style={{ fontSize: 13, color: '#aaa' }}>사용한 재료: {session.step1.ingredients.join(', ')}</p>
          </div>
        )}

        <button className="btn-delete-session" onClick={handleDelete}>🗑 이 기록 삭제</button>
      </div>
    </div>
  )
}

// ── 타임라인 뷰 ──────────────────────────────────
function TimelineView({ sessions, onSelect, onDelete }) {
  if (sessions.length === 0) {
    return <p className="empty-msg">저장된 기록이 없습니다.<br />레시피를 저장하면 여기에 나타나요.</p>
  }

  const groups = {}
  sessions.forEach((s) => {
    const d = s.timestamp.slice(0, 10)
    ;(groups[d] = groups[d] || []).push(s)
  })

  return (
    <div className="timeline">
      {Object.entries(groups).map(([date, items]) => (
        <div key={date} className="tl-group">
          <p className="tl-date-header">{fmtDate(date + 'T00:00:00')}</p>
          {items.map((s) => (
            <div key={s.id} className="tl-item" onClick={() => onSelect(s)}>
              {s.step1.image_thumbnail
                ? <img src={s.step1.image_thumbnail} className="tl-thumb" alt="" />
                : <div className="tl-thumb tl-placeholder">🍳</div>}
              <div className="tl-info">
                <p className="tl-recipe">{s.step2?.selected_recipe?.name || '—'}</p>
                <p className="tl-ingredients">
                  {s.step1.ingredients.slice(0, 3).join(', ')}
                  {s.step1.ingredients.length > 3 ? ' 외 ' + (s.step1.ingredients.length - 3) + '개' : ''}
                </p>
                <p className="tl-time">{fmtTime(s.timestamp)}</p>
              </div>
              <div className="tl-right">
                <span className={`action-badge ${ACTION_CLS[s.action] || ''}`}>
                  {ACTION_LABEL[s.action] || s.action}
                </span>
                <span className="tl-arrow">›</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

// ── 캘린더 뷰 ────────────────────────────────────
function CalendarView({ sessions }) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selected, setSelected] = useState(null)

  const sessionDates = useMemo(() => {
    const s = new Set()
    sessions.forEach((ses) => s.add(ses.timestamp.slice(0, 10)))
    return s
  }, [sessions])

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) } else setMonth(m => m - 1)
    setSelected(null)
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) } else setMonth(m => m + 1)
    setSelected(null)
  }

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  function dateStr(d) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }

  const daySessions = selected ? sessions.filter((s) => s.timestamp.startsWith(selected)) : []

  return (
    <div className="calendar">
      <div className="cal-nav">
        <button onClick={prevMonth}>‹</button>
        <span>{year}년 {month + 1}월</span>
        <button onClick={nextMonth}>›</button>
      </div>

      <div className="cal-weekdays">
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
          <span key={d} className={d === '일' ? 'sunday' : d === '토' ? 'saturday' : ''}>{d}</span>
        ))}
      </div>

      <div className="cal-grid">
        {cells.map((d, i) => {
          const ds = d ? dateStr(d) : null
          const hasSess = ds && sessionDates.has(ds)
          const isSelected = ds === selected
          const isToday = ds === today.toISOString().slice(0, 10)
          return (
            <div
              key={i}
              className={`cal-cell ${!d ? 'cal-empty' : ''} ${hasSess ? 'has-sess' : ''} ${isSelected ? 'cal-selected' : ''} ${isToday ? 'cal-today' : ''}`}
              onClick={() => d && setSelected(prev => prev === ds ? null : ds)}
            >
              {d}
              {hasSess && <span className="cal-dot" />}
            </div>
          )
        })}
      </div>

      {selected && (
        <div className="cal-day-sessions">
          <p className="cal-day-title">{fmtDate(selected + 'T00:00:00')}</p>
          {daySessions.length === 0
            ? <p className="empty-small">이 날의 기록이 없습니다</p>
            : daySessions.map((s) => (
              <div key={s.id} className="tl-item">
                {s.step1.image_thumbnail
                  ? <img src={s.step1.image_thumbnail} className="tl-thumb" alt="" />
                  : <div className="tl-thumb tl-placeholder">🍳</div>}
                <div className="tl-info">
                  <p className="tl-recipe">{s.step2?.selected_recipe?.name || '—'}</p>
                  <p className="tl-time">{fmtTime(s.timestamp)}</p>
                </div>
                <span className={`action-badge ${ACTION_CLS[s.action] || ''}`}>
                  {ACTION_LABEL[s.action]}
                </span>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

// ── 통계 뷰 ──────────────────────────────────────
function StatsView({ sessions }) {
  // 재료 TOP 5
  const ingCount = {}
  sessions.forEach((s) => s.step1.ingredients.forEach((ing) => { ingCount[ing] = (ingCount[ing] || 0) + 1 }))
  const topIng = Object.entries(ingCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxIng = topIng[0]?.[1] || 1

  // 레시피 TOP 3
  const recipeCount = {}
  sessions.forEach((s) => {
    const n = s.step2?.selected_recipe?.name
    if (n) recipeCount[n] = (recipeCount[n] || 0) + 1
  })
  const topRecipes = Object.entries(recipeCount).sort((a, b) => b[1] - a[1]).slice(0, 3)

  // 최근 7일
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const ds = d.toISOString().slice(0, 10)
    return { label: `${d.getMonth() + 1}/${d.getDate()}`, count: sessions.filter((s) => s.timestamp.startsWith(ds)).length }
  })
  const maxDay = Math.max(...days.map((d) => d.count), 1)

  return (
    <div className="stats">
      <div className="stat-card">
        <p className="stat-title">이번 달 자주 쓴 재료 TOP 5</p>
        {topIng.length === 0
          ? <p className="empty-small">데이터가 없습니다</p>
          : topIng.map(([name, cnt]) => (
            <div key={name} className="stat-bar-row">
              <span className="stat-label">{name}</span>
              <div className="stat-bar-bg">
                <div className="stat-bar-fill" style={{ width: `${(cnt / maxIng) * 100}%` }} />
              </div>
              <span className="stat-count">{cnt}회</span>
            </div>
          ))}
      </div>

      <div className="stat-card">
        <p className="stat-title">자주 선택한 레시피 TOP 3</p>
        {topRecipes.length === 0
          ? <p className="empty-small">데이터가 없습니다</p>
          : topRecipes.map(([name, cnt], i) => (
            <div key={name} className="stat-recipe-row">
              <span className="stat-rank">#{i + 1}</span>
              <span className="stat-recipe-name">{name}</span>
              <span className="stat-count">{cnt}회</span>
            </div>
          ))}
      </div>

      <div className="stat-card">
        <p className="stat-title">최근 7일 사용 횟수</p>
        <div className="stat-weekly">
          {days.map((d, i) => (
            <div key={i} className="stat-day-col">
              <div className="stat-day-bar-bg">
                <div className="stat-day-bar-fill" style={{ height: `${(d.count / maxDay) * 100}%` }} />
              </div>
              <span className="stat-day-label">{d.label}</span>
              {d.count > 0 && <span className="stat-day-count">{d.count}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── HistoryTab 루트 ───────────────────────────────
export default function HistoryTab({ userId, onHome }) {
  const [view, setView] = useState('timeline')
  const [sessions, setSessions] = useState(() => getSessions(userId))
  const [selectedSession, setSelectedSession] = useState(null)

  function refresh() {
    setSessions(getSessions(userId))
    setSelectedSession(null)
  }

  return (
    <div className="history-tab">
      <button className="btn-home" onClick={onHome}>🏠 홈으로</button>
      <div className="history-header">
        <div className="view-tabs">
          {[['timeline', '타임라인'], ['calendar', '캘린더'], ['stats', '통계']].map(([v, label]) => (
            <button key={v} className={`view-tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="history-count">총 {sessions.length}개의 기록</div>

      {view === 'timeline' && <TimelineView sessions={sessions} onSelect={setSelectedSession} onDelete={refresh} />}
      {view === 'calendar' && <CalendarView sessions={sessions} />}
      {view === 'stats'    && <StatsView sessions={sessions} />}

      <HistoryRecipeModal
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
        onDelete={refresh}
      />
    </div>
  )
}
