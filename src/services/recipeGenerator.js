import { chat } from './openrouter.js'

const MODEL = 'google/gemma-3-4b-it:free'

function buildPrompt(ingredients, filters) {
  const conditions = []
  if (filters.cookTime) conditions.push(`조리 시간 ${filters.cookTime}`)
  if (filters.difficulty) conditions.push(`난이도 ${filters.difficulty}`)
  if (filters.dietType) conditions.push(`${filters.dietType} 요리`)

  return `다음 재료로 만들 수 있는 레시피 2가지를 추천해주세요.

재료: ${ingredients.join(', ')}${conditions.length ? `\n조건: ${conditions.join(', ')}` : ''}

조리 순서는 각 단계마다 구체적인 시간, 불 세기, 양, 주의사항을 포함하여 상세하게 작성하세요.

반드시 한국어로, 아래 JSON 형식으로만 답하세요:
{"recipes":[{"name":"레시피명","cook_time":"20분","difficulty":"쉬움","servings":"2인분","description":"요리 한 줄 소개","used_ingredients":["재료1"],"missing_ingredients":["부족재료"],"steps":["1. 냄비에 물 1L를 넣고 강불에서 끓인다 (약 5분).","2. 두번째 단계 상세 설명."],"tips":"대체재료 및 맛을 높이는 팁","youtube_query":"레시피명 만들기"}]}`
}

function parseRecipes(raw) {
  // 1. {"recipes":[...]} 형태
  try {
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) {
      const obj = JSON.parse(match[0])
      if (Array.isArray(obj.recipes) && obj.recipes.length > 0) return obj.recipes
    }
  } catch {}

  // 2. 모델이 배열 [...] 로 바로 반환하는 경우
  try {
    const match = raw.match(/\[[\s\S]*\]/)
    if (match) {
      const arr = JSON.parse(match[0])
      if (Array.isArray(arr) && arr.length > 0) return arr
    }
  } catch {}

  return null
}

function youtubeUrl(recipe) {
  const query = recipe.youtube_query || `${recipe.name} 만들기`
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}

const FALLBACK_MODELS = [
  'google/gemma-3-4b-it:free',
  'google/gemma-3-1b-it:free',
  'meta-llama/llama-3.2-3b-instruct:free',
]

async function chatWithRetry(messages, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    for (const model of FALLBACK_MODELS) {
      try {
        return await chat(model, messages)
      } catch (err) {
        const is429 = err?.message?.includes('429') || err?.status === 429
        if (is429 && (i < maxRetries - 1 || model !== FALLBACK_MODELS.at(-1))) {
          // 429면 다음 모델 시도
          continue
        }
        throw err
      }
    }
    // 모든 모델 실패 시 2초 대기 후 재시도
    if (i < maxRetries - 1) await new Promise((r) => setTimeout(r, 2000))
  }
  throw new Error('모든 모델에서 rate limit 초과. 잠시 후 다시 시도해주세요.')
}

export async function generateRecipes(ingredients, filters = {}) {
  const prompt = buildPrompt(ingredients, filters)
  const raw = await chatWithRetry([{ role: 'user', content: prompt }])

  const recipes = parseRecipes(raw)
  if (!recipes) throw new Error('레시피 파싱 실패. 다시 시도해주세요.')

  const enriched = recipes.map((r) => ({ ...r, youtube_url: youtubeUrl(r) }))
  return { recipes: enriched, timestamp: new Date().toISOString() }
}
