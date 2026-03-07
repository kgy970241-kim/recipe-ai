const { chat } = require("./src/openrouter");

const MODEL = "google/gemma-3-4b-it:free";

async function main() {
  const reply = await chat(MODEL, [
    { role: "user", content: "Say hello in one sentence." },
  ]);
  console.log("Response:", reply);
}

main().catch(console.error);
