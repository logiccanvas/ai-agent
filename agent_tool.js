import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";
import axios from "axios";

const sendEmail = async ({ recipient, subject, body }) => {
  // Call your email provider here.
  return `Prepared email for ${recipient}: ${subject} and body ${body}`;
};

const weatherItemSchema = z.object({
  location: z.string(),
  degree_c: z.number().describe("The temperature in Celsius."),
  condition: z.string().optional().describe("The weather condition (e.g., sunny, cloudy, rainy)."),
});

const getWeatherResultSchema = z.object({
  results: z.array(weatherItemSchema).describe("List of weather reports (contains 1 item for a single location, or multiple for several)."),
});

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
  description: "Send an email to a specified recipient.",
  parameters: z.object({
    recipient: z.string().email().describe("The email address of the recipient."),
    subject: z.string().describe("The subject of the email."),
    body: z.string().describe("The body content of the email."),
  }),
  execute: sendEmail
});

const agent = new Agent({
  name: "Weather Agent",
  description: "An agent that provides weather information.",
  instructions:
    "you are an agent that provides weather information. When you receive a request for weather, respond with the current weather conditions for the specified location. If the location is not provided",
  tools: [get_weather_tool, send_email_tool],
  llm: {
    model: "gpt-6-luna",
    temperature: 0.5,
  },
  required: ["location"],
  outputType: getWeatherResultSchema,
});

async function getWeather(query = '') {
  const response = await run(
    agent,
    query,
  );
  console.log(response.finalOutput);
}

getWeather("What is the current weather in Murree, Islamabad, Lahore and Multan").catch(console.error);
