const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY
const BASE_URL = 'https://openrouter.ai/api/v1'

export async function chat(model, messages) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model, messages }),
  })

  if (!res.ok) {
    const err = await res.text()
    const error = new Error(`OpenRouter ${res.status}: ${err}`)
    error.status = res.status
    throw error
  }

  const data = await res.json()
  return data.choices[0].message.content
}
