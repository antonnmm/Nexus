# Nexus

An open-source, local-first AI workspace for multi-agent orchestration, intelligent model routing, software development and secure computer automation.

**0.1.0 · Planning prototype** — Turn a rough idea into an exportable brief. Keep one conversation per project and review specialist handoffs without switching chats.

## Start locally

Install [Node.js](https://nodejs.org/) 22 or newer. Download and extract [the source ZIP](https://github.com/antonnmm/Nexus/archive/refs/heads/main.zip), then open a terminal in the extracted folder.

```sh
node server.cjs
```

No npm install or API key required. The browser opens at [127.0.0.1:47831](http://127.0.0.1:47831). Keep the terminal open. Ctrl+C stops the service. Closing the browser tab alone leaves it running.

## Try it

1. Select **New project**, enter a name and describe a goal.
2. **Guided outline** is a fixed offline questionnaire. For model responses, start [Ollama](https://ollama.com/), install a local chat model, reopen Settings and select the model below the message box.
3. Answer the questions. Include important decisions explicitly in your messages.
4. Select **Review team**. Choose a template or installed model for each role and approve the direction. Interface, Engineering and Review run in order. They produce text proposals only.
5. Check **Dashboard** for status and reported token usage. **Export brief** saves the transcript as Markdown.

## Boundaries

- Projects live in this browser profile’s unencrypted local storage. Clearing site data removes them. Use one tab at a time and export important work. Exports contain the full conversation.
- Nexus contacts GitHub for release metadata on startup and manual refresh. It sends no chat text there. Settings links to newer releases. Installation is manual.
- Model calls go to the local Ollama service on port 11434. Use a trusted local installation and local weights. Cloud sign-in, live research, image generation, filesystem editing and computer control are future work.
- Context is bounded. The lead receives up to 12 recent messages. Specialists receive the last 3,000 characters of user instructions and short extracts from prior proposals. Review handoffs before acting on them.

## Development

Run `node --test test.cjs` and `node --check app.js`. For the optional browser test, start the server and run `python smoke.py` with Playwright and its Chromium browser installed.

[Product specification](docs/SPEC.md) · [Roadmap](docs/ROADMAP.md) · [MIT licence](LICENSE)
