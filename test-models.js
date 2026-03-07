const { chat, embed } = require("./src/openrouter");

const IMAGE_MODEL = "google/gemma-3-4b-it:free";
const EMBED_MODEL = "nvidia/llama-nemotron-embed-vl-1b-v2:free";

// 공개 음식 이미지 (Wikipedia)
const TEST_IMAGE_URL =
  "https://upload.wikimedia.org/wikipedia/commons/a/a3/Eq_it-na_pizza-margherita_sep2005_sml.jpg";

async function testImageRecognition() {
  console.log("=== [1] 이미지 인식 테스트 ===");
  console.log(`모델: ${IMAGE_MODEL}`);
  console.log(`이미지: ${TEST_IMAGE_URL}\n`);

  const reply = await chat(IMAGE_MODEL, [
    {
      role: "user",
      content: [
        { type: "image_url", image_url: { url: TEST_IMAGE_URL } },
        { type: "text", text: "이 이미지에 무엇이 있나요? 한국어로 설명해주세요." },
      ],
    },
  ]);

  console.log("응답:", reply);
}

async function testTextEmbedding() {
  console.log("\n=== [2] 텍스트 임베딩 테스트 ===");
  console.log(`모델: ${EMBED_MODEL}`);

  const text = "토마토 소스와 모차렐라 치즈를 올린 마르게리타 피자 레시피";
  console.log(`입력 텍스트: "${text}"\n`);

  const vector = await embed(EMBED_MODEL, text);

  console.log(`임베딩 벡터 차원: ${vector.length}`);
  console.log(`처음 5개 값: [${vector.slice(0, 5).map((v) => v.toFixed(6)).join(", ")}]`);
  console.log(`벡터 크기(norm): ${Math.sqrt(vector.reduce((s, v) => s + v * v, 0)).toFixed(6)}`);
}

async function main() {
  try {
    await testImageRecognition();
  } catch (e) {
    console.error("이미지 인식 실패:", e.message);
  }

  try {
    await testTextEmbedding();
  } catch (e) {
    console.error("텍스트 임베딩 실패:", e.message);
  }
}

main();
