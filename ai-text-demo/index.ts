import dotenv from "dotenv";
import { streamText } from "ai";

dotenv.config({ path: ".env.local" });

async function main() {
  const result = streamText({
    model: "openai/gpt-5.4",
    prompt: "Explain what an AI Gateway is in three short paragraphs.",
  });

  for await (const textPart of result.textStream) {
    process.stdout.write(textPart);
  }

  const usage = await result.usage;

  console.log("\n\n--- Token Usage ---");
  console.log(`Input tokens: ${usage.inputTokens}`);
  console.log(`Output tokens: ${usage.outputTokens}`);
  console.log(`Total tokens: ${usage.totalTokens}`);
}

main().catch((error) => {
  console.error("\nAI Gateway error:");
  console.error(error);
  process.exit(1);
});
