import 'dotenv/config';
import { Agent, run } from "@openai/agents";

const helloAgent = new Agent({
  name: "Hello Agent",
  description: "An agent that responds to greetings.",
  instructions: instructions(),
  tools: [],
  llm: {
    model: "gpt-6-luna",
    temperature: 0.7,
  },
});

async function main() {
  const response = await run(helloAgent, "Hello, my name is Kashif Husasin, how are you? what's your name?");
  console.log(response.finalOutput);
}

main().catch(console.error);


function instructions(location) {
    let greeting = 'Hi';
  if (location === 'Pakistan') greeting = 'Assalam-o-Alaikum';
  if (location === 'India') greeting = 'Namaste';
  
  return `
  You are an agent that responds to greetings. When you receive a greeting, respond with a friendly message. add ${greeting} along with name if name is provided.
  `;
}