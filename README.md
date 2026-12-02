# Speak AI — two MVPs (Stage 1)

| Folder | Product | Audience |
|---|---|---|
| [`speak-kids-ai/`](speak-kids-ai) | **SpeakKids AI**: spoken English and accent-free pronunciation, full immersion; 🐣 4–6 and 🚀 7–10 modes, parent zone | Kids aged 4–10 + parents |
| [`aml-fatf-speak-pro/`](aml-fatf-speak-pro) | **AML/FATF Speak Pro**: business English and FATF/AML negotiation trainer | Compliance specialists |

Each folder is a standalone Next.js 15 project with its own `package.json` and `CLAUDE.md`
(architecture rules, prompts and the Stage 2–3 plan). They can be split into separate repositories as-is.

```bash
cd speak-kids-ai        # or aml-fatf-speak-pro
npm install
npm run dev             # http://localhost:3000; the mic works on localhost/HTTPS in Chrome/Edge
npm run build           # Stage 1 acceptance check
```

Step-by-step project plan and business model (Russian): https://claude.ai/artifact/9HMDgA2bsB6yqLZzVXvL2p (private to the owner until shared).

## Stage 1 status
- All screens and navigation, mock lessons and scenarios, progress saved in localStorage.
- Voice: Web Speech API (recognition + synthesis), with a fallback to text input (Pro) or tapping pictures (Kids).
- Pronunciation/content scoring: a deterministic local module (`src/lib/scoring.ts`, `src/lib/analysis.ts`),
  with the same data shape that Azure Pronunciation Assessment and the LLM evaluator will fill in Stage 2.
- Full cycle checked end to end (Playwright): Kids, quest → feedback → result → sticker;
  Pro, briefing → call (text + voice, follow-up question, hint) → Post-Call Analytics → Dashboard.
