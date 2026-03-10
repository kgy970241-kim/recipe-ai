const PROFILES_KEY  = 'recipe_profiles'   // 전체 프로필 배열
const CURRENT_KEY   = 'recipe_current_id'  // 현재 로그인 프로필 id
const SESSIONS_KEY  = 'recipe_sessions'    // 전체 세션 배열 (user_id 포함)

// ── 프로필 ──────────────────────────────────────
export function getAllProfiles() {
  try { return JSON.parse(localStorage.getItem(PROFILES_KEY)) || [] } catch { return [] }
}

export function getProfile() {
  const id = localStorage.getItem(CURRENT_KEY)
  if (!id) return null
  return getAllProfiles().find((p) => p.id === id) || null
}

export function saveProfile(profile) {
  const profiles = getAllProfiles()
  const idx = profiles.findIndex((p) => p.id === profile.id)
  if (idx >= 0) profiles[idx] = profile
  else profiles.push(profile)
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
  localStorage.setItem(CURRENT_KEY, profile.id)
}

export function loginProfile(id) {
  localStorage.setItem(CURRENT_KEY, id)
}

export function logoutProfile() {
  localStorage.removeItem(CURRENT_KEY)
}

// ── 세션 ────────────────────────────────────────
function getAllSessions() {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY)) || [] } catch { return [] }
}

export function getSessions(userId) {
  const all = getAllSessions()
  return userId ? all.filter((s) => s.user_id === userId) : all
}

export function countSessions(userId) {
  return getSessions(userId).length
}

export function addSession(session) {
  const all = getAllSessions()
  all.unshift(session)
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(all))
}

export function deleteSession(sessionId) {
  const all = getAllSessions().filter((s) => s.id !== sessionId)
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(all))
}

// ── 썸네일 ──────────────────────────────────────
export function generateThumbnail(base64, size = 100) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      const ratio = Math.max(size / img.width, size / img.height)
      const w = img.width * ratio
      const h = img.height * ratio
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      resolve(canvas.toDataURL('image/jpeg', 0.6))
    }
    img.onerror = () => resolve(null)
    img.src = base64
  })
}

// ── 레시피 HTML 내보내기 / 공유 ─────────────────
function buildRecipeHTML(recipe) {
  const steps = (recipe.steps || [])
    .map((s, i) => `<li><span class="num">${i + 1}</span><span>${s.replace(/^\d+\.\s*/, '')}</span></li>`)
    .join('')
  const haveIngredients = (recipe.used_ingredients || [])
    .map((t) => `<span class="tag have">${t}</span>`).join('')
  const missingIngredients = (recipe.missing_ingredients || [])
    .map((t) => `<span class="tag missing">+${t} 필요</span>`).join('')
  const youtubeBtn = recipe.youtube_url
    ? `<a class="yt-btn" href="${recipe.youtube_url}" target="_blank">▶ 유튜브에서 영상으로 보기</a>`
    : ''
  const tipBlock = recipe.tips
    ? `<div class="tip"><span>💡</span><p>${recipe.tips}</p></div>`
    : ''

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"/>
<title>${recipe.name} — 레시피 AI</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans KR',sans-serif;background:#faf8f5;color:#2d2d2d;padding:16px 16px 40px;max-width:480px;margin:0 auto}
  .header{background:#fff;border-radius:16px;padding:20px;margin-bottom:14px;box-shadow:0 2px 12px rgba(0,0,0,.07)}
  h1{font-size:22px;font-weight:800;margin-bottom:8px;letter-spacing:-.5px}
  .desc{font-size:14px;color:#888;line-height:1.6;margin-bottom:12px}
  .badges{display:flex;flex-wrap:wrap;gap:6px}
  .badge{font-size:12px;padding:4px 12px;border-radius:20px;font-weight:600}
  .b-time{background:#e3f2fd;color:#1565c0}
  .b-serve{background:#f3e5f5;color:#6a1b9a}
  .b-diff{background:#fce4ec;color:#880e4f}
  .card{background:#fff;border-radius:16px;padding:18px;margin-bottom:12px;box-shadow:0 2px 12px rgba(0,0,0,.07)}
  .card-title{font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.5px;margin-bottom:12px}
  .tags{display:flex;flex-wrap:wrap;gap:6px}
  .tag{font-size:13px;padding:4px 12px;border-radius:20px;font-weight:500}
  .have{background:#f1f8e9;color:#33691e;border:1px solid #c5e1a5}
  .missing{background:#f5f5f5;color:#9e9e9e;border:1px solid #e0e0e0}
  ol.steps{list-style:none;counter-reset:step;display:flex;flex-direction:column;gap:12px}
  ol.steps li{display:flex;gap:12px;font-size:14px;line-height:1.6;counter-increment:step}
  .num{min-width:26px;height:26px;background:#4caf50;color:#fff;border-radius:50%;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
  .tip{background:#fffde7;border-radius:12px;padding:14px;display:flex;gap:10px;font-size:14px;line-height:1.6;color:#5d4037;margin-bottom:12px}
  .yt-btn{display:block;width:100%;padding:16px;background:#ff0000;color:#fff;border:none;border-radius:12px;font-size:15px;font-weight:700;text-align:center;text-decoration:none;margin-top:4px}
  .footer{text-align:center;font-size:11px;color:#bbb;margin-top:24px}
</style>
</head>
<body>
  <div class="header">
    <h1>${recipe.name}</h1>
    ${recipe.description ? `<p class="desc">${recipe.description}</p>` : ''}
    <div class="badges">
      ${recipe.cook_time ? `<span class="badge b-time">⏱ ${recipe.cook_time}</span>` : ''}
      ${recipe.servings  ? `<span class="badge b-serve">🍽 ${recipe.servings}</span>` : ''}
      ${recipe.difficulty ? `<span class="badge b-diff">${recipe.difficulty}</span>` : ''}
    </div>
  </div>

  <div class="card">
    <p class="card-title">재료</p>
    <div class="tags">${haveIngredients}${missingIngredients}</div>
  </div>

  <div class="card">
    <p class="card-title">조리 순서</p>
    <ol class="steps">${steps}</ol>
  </div>

  ${tipBlock}
  ${youtubeBtn}
  <p class="footer">레시피 AI로 생성된 레시피</p>
</body>
</html>`
}

export async function shareRecipe(recipe) {
  const html = buildRecipeHTML(recipe)
  const fileName = `${recipe.name}.html`
  const file = new File([html], fileName, { type: 'text/html' })

  // 모바일 Web Share API (파일 공유)
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file], title: recipe.name })
    return
  }

  // 폴백: HTML 파일 다운로드
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
}
