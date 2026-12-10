import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";

import fs from "node:fs/promises";

const fetchAvailablePlans = tool({
  name: "fetch_available_plans",
  description: "Fetch available internet plans.",
  parameters: z.object({}),
  execute: async () => {
    return [
      {
        planId: "1",
        name: "Basic Plan",
        price: 29.99,
        speed: "50 Mbps",
      },
      {
        planId: "2",
        name: "Standard Plan",
        price: 49.99,
        speed: "100 Mbps",
      },
      {
        planId: "3",
        name: "Premium Plan",
        price: 79.99,
        speed: "200 Mbps",
      },
    ];
  },
});

const processRefund = tool({
  name: "process_refund_request",
  description: "Process a refund request for a given plan.",
  parameters: z.object({
    customerId: z
      .string()
      .describe("The ID of the customer requesting the refund."),
    planId: z
      .string()
      .describe("The ID of the plan for which the refund is requested."),
    reason: z.string().describe("The reason for the refund request."),
  }),
  execute: async ({ customerId, planId, reason }) => {
    await fs.appendFile(
      "./refund.txt",
      `Refund Request - Customer ID: ${customerId}, Plan ID: ${planId}, Reason: ${reason}\n`,
      "utf-8",
    );

    return {
      refundIssued: true,
    };
  },
});

const refundAgent = new Agent({
  name: "Refund Agent",
  description: "An agent that handles refund requests.",
  instructions:
    "you are an agent that handles refund requests for internet provider company.",
  tools: [processRefund],
});

const salesAgent = new Agent({
  name: "Sales Agent",
  description: "An agent that provides sales information.",
  instructions:
    "you are an agent that provides sales information for internet provider company. Talk to user and help them find with their queries.",
  tools: [fetchAvailablePlans, refundAgent.asTool({
    toolName: "refund_expert",
    toolDescription: "An expert agent that handles refund requests for internet provider company.",
  })],
  model: "gpt-6-luna"
});

async function main(query = "") {
  const result = await run(salesAgent, query);

  console.log(result.finalOutput);
}

main("I need a refund on my plan. customer ID: 234, plan ID: 2, reason: Switching to a different provider.").catch((error) => {
  console.error("Error running the agent:", error);
});
