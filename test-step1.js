require('dotenv').config()
const fs = require('fs')
const path = require('path')
const { chat } = require('./src/openrouter')

const MODEL = 'google/gemma-3-4b-it:free'

const TEST_IMAGES = [
  {
    label: '피자 재료 (URL)',
    source: 'url',
    value: 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Eq_it-na_pizza-margherita_sep2005_sml.jpg',
  },
  {
    label: '채소 모둠 (로컬 파일)',
    source: 'file',
    value: path.join(__dirname, 'test-images/vegetables.jpg'),
  },
  {
    label: '과일 모둠 (로컬 파일)',
    source: 'file',
    value: path.join(__dirname, 'test-images/fruits.jpg'),
  },
]

const PROMPT = `이 이미지에서 보이는 식재료를 모두 추출하세요.
반드시 한국어로, 아래 JSON 형식으로만 답하세요:
{"ingredients": ["재료1", "재료2", ...]}`

function parseIngredients(raw) {
  try {
    const match = raw.match(/\{[\s\S]*?\}/)
    if (match) {
      const obj = JSON.parse(match[0])
      if (Array.isArray(obj.ingredients)) return { ingredients: obj.ingredients, confidence: 'high' }
    }
  } catch {}
  try {
    const match = raw.match(/\[([^\]]+)\]/)
    if (match) {
      const items = match[1].split(',').map(s => s.replace(/["']/g, '').trim()).filter(Boolean)
      if (items.length) return { ingredients: items, confidence: 'medium' }
    }
  } catch {}
  return { ingredients: [], confidence: 'low' }
}

function fileToBase64(filePath) {
  const buf = fs.readFileSync(filePath)
  return `data:image/jpeg;base64,${buf.toString('base64')}`
}

async function testImage({ label, source, value }) {
  console.log(`\n${'─'.repeat(52)}`)
  console.log(`📷  테스트: ${label}`)

  const imageUrl = source === 'file' ? fileToBase64(value) : value
  if (source === 'file') {
    const size = Math.round(fs.statSync(value).size / 1024)
    console.log(`📦  파일 크기: ${size}KB → base64 변환 완료`)
  }

  console.log(`⏳  Gemma 모델 분석 중...`)

  const start = Date.now()
  let raw
  try {
    raw = await chat(MODEL, [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: imageUrl } },
          { type: 'text', text: PROMPT },
        ],
      },
    ])
  } catch (e) {
    console.log(`❌  API 오류: ${e.message.slice(0, 120)}`)
    return
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1)
  const { ingredients, confidence } = parseIngredients(raw)
  const confIcon = { high: '🟢', medium: '🟡', low: '🔴' }[confidence]

  console.log(`✅  완료 (${elapsed}초) | 정확도: ${confIcon} ${confidence}`)
  console.log(`🥬  인식 재료 (${ingredients.length}개):`)
  ingredients.forEach((item, i) => console.log(`     ${i + 1}. ${item}`))
  console.log(`📝  원문: ${raw.trim().slice(0, 150)}${raw.trim().length > 150 ? '...' : ''}`)
}

async function main() {
  console.log('═'.repeat(52))
  console.log('  PRD Step 1 — 이미지 식재료 인식 실행 테스트')
  console.log('  모델: google/gemma-3-4b-it:free')
  console.log('═'.repeat(52))

  for (let i = 0; i < TEST_IMAGES.length; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, 3000))
    await testImage(TEST_IMAGES[i])
  }

  console.log(`\n${'═'.repeat(52)}`)
  console.log('  테스트 완료 | 앱 UI → http://localhost:5174')
  console.log('═'.repeat(52))
}

main().catch(console.error)
