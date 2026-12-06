# Tanish Bhandari — Portfolio

Interactive 3D WebGL portfolio for **Tanish Bhandari** (AI Engineer — LLM agents, evaluation, RAG systems).

## Preview locally

```sh
python serve.py
```

Open [http://localhost:8779/](http://localhost:8779/).

## Update content

Edit `portfolio.config.json`, then:

```sh
node scripts/apply-config.mjs
```

Sync the four featured projects from your GitHub pins:

```sh
node scripts/sync-github-pins.mjs
```

## Deploy

Static SPA — publish the repo root to Cloudflare Pages, Vercel, Netlify, or GitHub Pages (SPA fallback to `index.html`).

## License

MIT © 2026 Tanish Bhandari
