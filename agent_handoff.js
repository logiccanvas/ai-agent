import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";
import { RECOMMENDED_PROMPT_PREFIX } from '@openai/agents-core/extensions';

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
  tools: [fetchAvailablePlans],
  model: "gpt-6-luna"
});

const customerFacingAgent = Agent.create({
  name: "Customer Facing Agent",
  description: "An agent that interacts with customers and provides information.",
  instructions: `${RECOMMENDED_PROMPT_PREFIX}
    Help the user with their questions.
    If the user asks about refunds, hand off to the refund agent.
    If the user asks about available plans, hand off to the sales agent.
    `.trimStart(),
  handoffs: [salesAgent, refundAgent],
  model: "gpt-6-luna",
});

async function main(query = "") {
  const result = await run(customerFacingAgent, query);

  console.log(result.finalOutput);
  console.log(result.history);
}

main("can you help me with my internet plan? what plans do you have and which one is best for to save money yet good at speed?").catch((error) => {
  console.error("Error running the agent:", error);
});
