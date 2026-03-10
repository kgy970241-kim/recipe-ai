import { useState } from 'react'
import { getAllProfiles, countSessions, loginProfile, saveProfile } from '../services/storage'
import './ProfileSetup.css'

export default function ProfileSetup({ onComplete, onCancel }) {
  const profiles = getAllProfiles()
  const [showNew, setShowNew] = useState(profiles.length === 0)
  const [name, setName] = useState('')

  function handleLogin(profile) {
    loginProfile(profile.id)
    onComplete(profile, false)   // 기존 사용자 → 히스토리 탭
  }

  function handleCreate(e) {
    e.preventDefault()
    if (!name.trim()) return
    const p = {
      id: crypto.randomUUID(),
      name: name.trim(),
      created_at: new Date().toISOString(),
    }
    saveProfile(p)
    onComplete(p, true)   // 신규 사용자 → 메인 탭
  }

  return (
    <div className="profile-setup">
      {onCancel && (
        <button className="btn-home" onClick={onCancel}>🏠 홈으로</button>
      )}
      <div className="setup-icon">🍳</div>

      {/* 기존 사용자 목록 */}
      {!showNew && profiles.length > 0 && (
        <>
          <h2>누구세요?</h2>
          <p>이름을 선택하면 이전 레시피 기록을 볼 수 있어요</p>
          <div className="profile-list">
            {profiles.map((p) => {
              const cnt = countSessions(p.id)
              return (
                <button key={p.id} className="profile-card" onClick={() => handleLogin(p)}>
                  <span className="profile-avatar">{p.name[0]}</span>
                  <div className="profile-info">
                    <span className="profile-name">{p.name}</span>
                    <span className="profile-count">레시피 {cnt}개 저장됨</span>
                  </div>
                  <span className="profile-arrow">›</span>
                </button>
              )
            })}
          </div>
          <button className="btn-new-profile" onClick={() => setShowNew(true)}>
            + 다른 이름으로 시작
          </button>
        </>
      )}

      {/* 새 프로필 생성 */}
      {showNew && (
        <>
          <h2>{profiles.length > 0 ? '새 이름으로 시작' : '처음 오셨나요?'}</h2>
          <p>이름을 입력하면 레시피 기록을 저장할 수 있어요</p>
          <form onSubmit={handleCreate}>
            <input
              type="text"
              placeholder="이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              autoFocus
            />
            <button type="submit" disabled={!name.trim()}>
              시작하기 →
            </button>
          </form>
          {profiles.length > 0 && (
            <button className="btn-back" onClick={() => setShowNew(false)}>
              ← 목록으로
            </button>
          )}
        </>
      )}
    </div>
  )
}
