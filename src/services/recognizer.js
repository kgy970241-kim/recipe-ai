import { chat } from './openrouter.js'

const MODEL = 'google/gemma-3-4b-it:free'

const PROMPT = `이 이미지에서 보이는 식재료를 모두 추출하세요.
반드시 한국어로, 아래 JSON 형식으로만 답하세요:
{"ingredients": ["재료1", "재료2", ...]}`

function parseResponse(raw) {
  // 1. 전체 JSON 파싱 시도
  try {
    const obj = JSON.parse(raw)
    if (Array.isArray(obj.ingredients)) {
      return { ingredients: obj.ingredients, confidence: 'high' }
    }
  } catch {}

  // 2. JSON 객체 추출
  try {
    const match = raw.match(/\{[\s\S]*?\}/)
    if (match) {
      const obj = JSON.parse(match[0])
      if (Array.isArray(obj.ingredients)) {
        return { ingredients: obj.ingredients, confidence: 'high' }
      }
    }
  } catch {}

  // 3. 배열 추출 (폴백)
  try {
    const match = raw.match(/\[([^\]]+)\]/)
    if (match) {
      const items = match[1]
        .split(',')
        .map((s) => s.replace(/["']/g, '').trim())
        .filter(Boolean)
      if (items.length > 0) {
        return { ingredients: items, confidence: 'medium' }
      }
    }
  } catch {}

  return { ingredients: [], confidence: 'low' }
}

function simpleHash(str) {
  let h = 0
  for (let i = 0; i < Math.min(str.length, 500); i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  }
  return (h >>> 0).toString(16)
}

const VISION_MODELS = [
  'google/gemma-3-4b-it:free',
  'google/gemma-3-1b-it:free',
  'meta-llama/llama-3.2-11b-vision-instruct:free',
]

async function callModelWithRetry(imageBase64, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    for (const model of VISION_MODELS) {
      try {
        return await chat(model, [
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: imageBase64 } },
              { type: 'text', text: PROMPT },
            ],
          },
        ])
      } catch (err) {
        const is429 = err?.message?.includes('429') || err?.status === 429
        if (is429 && (i < maxRetries - 1 || model !== VISION_MODELS.at(-1))) {
          continue
        }
        throw err
      }
    }
    if (i < maxRetries - 1) await new Promise((r) => setTimeout(r, 2000))
  }
  throw new Error('모든 모델에서 rate limit 초과. 잠시 후 다시 시도해주세요.')
}

export async function recognizeIngredients(imageBase64) {
  let raw
  try {
    raw = await callModelWithRetry(imageBase64)
  } catch {
    raw = await callModelWithRetry(imageBase64)
  }

  const { ingredients, confidence } = parseResponse(raw)

  return {
    ingredients,
    confidence,
    raw_response: raw,
    timestamp: new Date().toISOString(),
    image_hash: simpleHash(imageBase64),
  }
}
