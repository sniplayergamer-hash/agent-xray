# agent-xray

**The "View Source" for the AI Agent Era.**

A zero-telemetry, 100% local Manifest V3 browser extension that inspects any webpage for `llms.txt`, AI bot rules in `robots.txt`, hidden prompt-injection traps (`0px` text, `opacity: 0`, white-on-white, HTML comments), and copies clean, token-counted Markdown in one click.

## Install in 30 Seconds (Zero Build Step)

1. Clone or download this repository.
2. Open `chrome://extensions` (or Edge/Brave).
3. Enable **Developer mode** -> click **Load unpacked** -> select the repository root folder.

No `npm install`, no build pipeline, no account required.

## Permissions & Zero-Telemetry Guarantee

| Permission | Why It Is Needed | Leaves Browser? |
|---|---|---|
| `activeTab` | Inspect the current page only when you click the icon | Never |
| `scripting` | Scan hidden DOM elements and extract clean Markdown on click | Never |
| `clipboardWrite` | Copy clean Markdown to your clipboard | Never |

## What It Checks

- **`llms.txt` & `llms-full.txt` Radar:** Instantly shows whether the site exposes machine-readable agent docs.
- **AI Bot Policy Matrix:** Parses `robots.txt` for `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `Google-Extended`, `PerplexityBot`, and `CCBot`.
- **Prompt-Injection Radar:** Scans hidden DOM nodes and HTML comments for instruction-override, system-prompt, role-hijack, and exfiltration directives.
- **Clean Token-Counted Markdown:** Strips `<nav>`, `<footer>`, `<script>`, and `<style>` and shows estimated token count before copying.

## When to Use (and When NOT to Use)

- **Use `agent-xray`** before feeding documentation or untrusted web pages to coding agents, or while auditing your own site's GEO / `llms.txt` readiness.
- **Do NOT use `agent-xray`** as a replacement for server-side sandboxing or enterprise WAFs; it is a fast local developer inspector.

## Run Tests

```bash
npm test
```

## License

MIT
