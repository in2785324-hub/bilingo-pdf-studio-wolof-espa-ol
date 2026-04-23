# Content seed

## Bootstrap (runs in dev)

`bun run dev` runs `seedBible` + `seedReadingPlans` in background — Genesis 1–3 and a sample reading plan, so vite starts immediately. Idempotent.

## Full import from URL

```bash
bun run import:content -- <sourceBaseUrl> [textName] [--quick]
```

Script fetches from URL and feeds `insertTextConfig` + `importBook`. `--quick` = first 3 chapters of first book.
