# NEXORA

AI Business Operating System — built from scratch with Next.js, React and TypeScript.

## Principles
- No database, Supabase, authentication or account system.
- Browser-local persistence only (`localStorage`).
- Missing business data stays unknown; never fabricate KPIs, benchmarks or charts.
- AI responses are only shown when a real provider is configured; no mock analysis.

## Development

```bash
npm install
npm run dev
```

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in `.env.local` to enable AI features. The key is server-side only.
