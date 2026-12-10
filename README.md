# AI Agent Examples

A small Node.js project for exploring agent patterns with the OpenAI Agents SDK. The examples are standalone scripts: each file builds one or more agents, runs a sample request, and prints the result in the terminal.

## What’s included

| File | What it demonstrates |
| --- | --- |
| `index.js` | A basic greeting agent. Its instruction builder supports location-based greeting variants; the current run uses the default greeting and a sample message. |
| `agent_tool.js` | An agent with tools: a weather lookup using `wttr.in` and a mock email preparation tool. The sample asks for weather in several cities. |
| `agent_manager.js` | A sales agent that can list hard-coded internet plans or delegate a refund request to a refund agent. Refund requests are appended to `refund.txt`. |
| `agent_handoff.js` | A customer-facing agent that can hand plan questions to a sales agent and refund requests to a refund agent. The sample asks about plans and prints the run history. |
| `agent_guardrails.js` | A math agent with an input check that screens for math-only requests and an output check that independently reviews its answer. |

These are learning examples, not production integrations. Plan details are hard-coded. The refund example records a request locally; it does not contact a provider or issue a real refund. The email tool only returns a “prepared email” message and does not send email. The weather example calls the public `wttr.in` service and needs network access.

## Requirements

- Node.js with npm
- An OpenAI API key with access to the model configured in the examples (`gpt-6-luna`)
- Internet access for model requests and the weather example

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root and add your API key:

   ```dotenv
   OPENAI_API_KEY=your_api_key_here
   ```

   Keep `.env` private. It is excluded from Git by `.gitignore`.

## Run an example

Run any example directly with Node.js from the project root:

```bash
node index.js
node agent_tool.js
node agent_manager.js
node agent_handoff.js
node agent_guardrails.js
```

The `npm run dev` command runs `index.js` in watch mode:

```bash
npm run dev
```

Each script currently contains its sample input in the source file. To try a different prompt, edit the `main(...)`, `getWeather(...)`, or `run(...)` input in that example, then run it again.

## Notes

- `agent_tool.js` declares a structured weather output shape, while the weather tool currently returns plain text. Change the tool or output schema if you want to enforce structured weather results.
- `agent_manager.js` and `agent_handoff.js` append refund examples to `refund.txt`. That runtime file is ignored by Git and may contain customer details.
- `npm test` is only a placeholder and exits with an error; no automated test suite is configured yet.
