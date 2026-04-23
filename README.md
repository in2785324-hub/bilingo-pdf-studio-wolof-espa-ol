# Sacred Reading

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/in2785324-hub/bilingo-pdf-studio-wolof-espa-ol)

A modern, mobile-first app for reading sacred texts with AI-powered insights, reading plans, progress tracking, and social features. Built for spiritual growth with highlights, bookmarks, quizzes, and personalized reflections.

## ✨ Features

- **Interactive Reader**: Smooth chapter navigation, verse highlighting, bookmarks, and notes
- **AI Spiritual Coach**: Chat interface, verse explanations, personalized reflections (with usage limits)
- **Semantic Search**: Keyword and AI-powered passage discovery
- **Reading Plans**: Structured daily readings with progress tracking and quizzes
- **Progress & Analytics**: Reading streaks, weekly summaries, milestone celebrations
- **Favorites Dashboard**: Manage highlights, bookmarks, and notes
- **Daily Verse**: Verse of the day with sharing and AI actions
- **Offline-First**: Local storage sync, anonymous access
- **Multi-Language**: RTL support, customizable themes and font sizes
- **PWA Ready**: Installable, responsive design (mobile + desktop)

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router
- **Backend**: Convex (Realtime DB + Auth + File Storage), Cloudflare Workers
- **AI**: OpenRouter integration (Gemini models)
- **State**: Tanstack Query, Zustand, Immer
- **Auth**: Convex Auth (Email OTP + Anonymous)
- **Other**: Lucide Icons, Framer Motion, Sonner (Toasts), Convex Search

## 🚀 Quick Start

### Prerequisites
- [Bun](https://bun.sh/) v1.1+
- [Cloudflare Account](https://dash.cloudflare.com/) (free tier)
- [Convex Account](https://dashboard.convex.dev/) (free tier)

### Installation

1. Clone & install:
   ```bash
   git clone <your-repo>
   cd <your-repo>
   bun install
   ```

2. Configure environment (create `.env`):
   ```
   VITE_CONVEX_URL=https://your-project.convex.cloud
   ```

3. Deploy backend & seed content:
   ```bash
   bun run backend:deploy
   ```

4. Run development server:
   ```bash
   bun dev
   ```
   Opens at `http://localhost:3000` (or `$PORT`)

## 💻 Development

- **Hot Reload**: Frontend auto-reloads on changes
- **Backend Sync**: `bun dev` auto-deploys Convex on schema changes
- **Content Seeding**: Runs automatically on first `bun dev` (Genesis sample + plans)
- **AI Setup**: Add `ANDROMO_AI_API_KEY` env var for AI features (OpenRouter)
- **Custom Content**: Edit `convex/seed/importContent.ts` or use `bun run import:content`
- **Type Generation**: `bun run cf-typegen`
- **Lint**: `bun run lint`

| Script | Description |
|--------|-------------|
| `bun dev` | Start dev server + seed content |
| `bun build` | Build for production |
| `bun preview` | Preview production build |
| `bun deploy` | Deploy to Cloudflare Workers |
| `bun run backend:deploy` | Deploy Convex backend |

## ☁️ Deployment

1. **Cloudflare Workers** (one-click):
   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/in2785324-hub/bilingo-pdf-studio-wolof-espa-ol)

2. **Manual Deploy**:
   ```bash
   bun run build
   bun run deploy
   ```

3. **Custom Domain**: Update `wrangler.jsonc` & run `bun deploy`

4. **Environment Variables** (Cloudflare Dashboard or CLI):
   ```
   VITE_CONVEX_URL=https://your-project.convex.cloud
   ANDROMO_AI_API_KEY=your_openrouter_key  # Optional for AI
   ANDROMO_SMTP_URL=your_smtp_url          # Optional for email auth
   ANDROMO_SMTP_API_KEY=your_smtp_key
   CONVEX_SITE_URL=https://your-domain.com
   ```

## 📱 Usage Examples

- **Read**: `/read/genesis/1` – Navigate books/chapters
- **AI Chat**: `/ai-chat` – Ask spiritual questions
- **Search**: `/search` – Find "love" or use AI search
- **Plans**: `/plans` – Start "Genesis in 7 Days"
- **Favorites**: `/favorites` – View highlights/bookmarks

## 🤝 Contributing

1. Fork & clone
2. `bun install`
3. Create feature branch: `git checkout -b feature/xyz`
4. Commit: `git commit -m "feat: add xyz"`
5. Push & PR

## 📄 License

MIT – See [LICENSE](LICENSE) (add if needed)

## 🙏 Acknowledgments

Built with [Cloudflare Workers](https://workers.cloudflare.com/), [Convex](https://convex.dev/), [shadcn/ui](https://ui.shadcn.com/), and love for sacred study.