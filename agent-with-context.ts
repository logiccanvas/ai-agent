import "dotenv/config";
import { Agent, run, tool, RunContext } from "@openai/agents";
import { z } from "zod";

interface queryContextType {
  userId: string;
  userName: string;
}

const getUserInfoTool = tool({
  name: "get_user_info",
  description: "A tool to get the user's information from the context.",
  parameters: z.object({}),
  execute: async (_, ctx?: RunContext<queryContextType>): Promise<string> => {
    return `userId: ${ctx?.context.userId}\n userName: ${ctx?.context.userName}` 
  },
});

const customerSupportAgent = new Agent<queryContextType>({
  name: "Customer Support Agent",
  instructions: () => `You are a customer support agent. You have access to the user's context, which includes their userId and userName. Use this information t o provide personalized responses to the user's queries.`,
  model: "gpt-6-luna",
  tools: [getUserInfoTool],
});

const main = async (query: string, context: queryContextType) => {
  const result = await run(customerSupportAgent, query, {
    context,
  });

  console.log(result.finalOutput);
};

main("Hey, what is my name ?", { userId: "user123", userName: "Kashif" }).catch((error) => {
  console.error("Error running the agent:", error);
});
