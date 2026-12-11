import "dotenv/config";
import { Agent, run, tool, RunContext } from "@openai/agents";
import { z } from "zod";
import axios from "axios";
import { Resend } from "resend";
import readline from "node:readline/promises";

const resend = new Resend(process.env.RESEND_API_KEY);

const get_weather_tool = tool({
  name: "get_weather",
  description: "Get the current weather for a given location.",
  parameters: z.object({
    location: z.string().describe("The location to get the weather for."),
  }),
  execute: async ({ location }) => {
    console.log(`🛠️ Executing get_weather tool for location: ${location}`);
    const url = `https://wttr.in/${location.toLowerCase()}?format=%C+%t`;

    const response = await axios.get(url, { responseType: "text" });

    return `The current weather in ${location} is: ${response.data}`;
  },
});

const send_email_tool = tool({
  name: "send_email",
  description: "Send an email with the given subject and body.",
  parameters: z.object({
    to: z.string().email().describe("The recipient's email address."),
    subject: z.string().describe("The subject of the email."),
    body: z.string().describe("The body of the email."),
  }),
  needsApproval: true,
  execute: async ({ to, subject, body }) => {
    console.log(`🛠️ Executing send_email to: ${to}`);

    try {
      const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM!,
        to,
        subject,
        text: body,
      });

      if (error) {
        console.error("❌ Email error:", error.message);

        return {
          success: false,
          message: error.message,
        };
      }

      console.log("✅ Email accepted:", data?.id);

      return {
        success: true,
        message: `Email submitted successfully to ${to}`,
        emailId: data?.id,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to send email",
      };
    }
  },
});

const agent = new Agent({
  name: "Weather Agent",
  instructions: () =>
    `You are a weather agent. You have access to a tool that can get the current weather for a given location. Use this tool to provide accurate weather information to the user. and  sending it using email`,
  model: "gpt-6-luna",
  tools: [get_weather_tool, send_email_tool],
});

const main = async (query: string) => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    let result = await run(agent, query);

    while (result.interruptions.length > 0) {
      const state = result.state;

      for (const interruption of result.interruptions) {
        const answer = await rl.question(
          "Do you approve this action? (yes/no): ",
        );

        if (["yes", "y"].includes(answer.trim().toLowerCase())) {
          state.approve(interruption);
        } else {
          state.reject(interruption);
        }
      }

      result = await run(agent, state);
    }

    console.log(result.finalOutput);
  } finally {
    rl.close();
  }
};

main("What is the weather in New York, Islamabad and London? send me on logiccanvas@gmail.com").catch(
  (error) => {
    console.error("Error running the agent:", error);
  },
);
