# Usage — Religious Reading App

This template is a full religious text reader with AI study features, reading plans, quizzes, and progress tracking.

**CRITICAL: Preserve the template structure.** Do NOT rewrite the app shell or foundational setup. Copy patterns from existing pages and components, and extend the current structure instead of replacing it.

## Stack
- Frontend: React Router 6 + TypeScript + Tailwind + shadcn/ui
- Backend: Convex (queries, mutations, actions, auth)
- Hosting: Cloudflare Workers
- AI: OpenRouter-compatible API via `ANDROMO_AI_API_KEY`

## Core Features Included
- Book -> chapter -> verse reading flow
- Verse actions: highlight, favorite, copy, share, note, explain
- Daily verse card and reading streak
- AI chat coach + AI reflections + AI verse explanation
- AI semantic search (keyword extraction + full-text search)
- Reading plans + day progress + quizzes
- i18n-ready UI + theme/font size settings

## Code Organization

### Frontend Structure
- `src/pages/*` contains route pages: Home, Reader, Search, AI Chat, Reflection, Favorites, Plans, Quizzes, Settings.
- `src/components/reader/*` contains reader-specific UI.
- `src/components/ai/*` contains AI chat, reflection, explanation, and usage UI.
- `src/components/layout/AppLayout.tsx` is the shell wrapper.
- `src/components/layout/Navigation.tsx` is the live navigation component used by this template.
- `src/contexts/AppContext.tsx` manages language, theme, font size, and RTL mode.
- `src/lib/i18n.ts` contains translations and `t()`.

### Backend Structure
- `convex/schema.ts` defines all tables and indexes.
- `convex/auth.ts` handles password auth, email verification/reset, and anonymous access.
- `convex/content.ts` handles books, chapters, verses, and daily verse content.
- `convex/userProgress.ts` handles highlights, bookmarks, notes, streaks, and preferences.
- `convex/chat.ts`, `convex/reflections.ts`, `convex/aiFeatures.ts`, `convex/aiUsage.ts` power AI features.
- `convex/readingPlans.ts` and `convex/quizzes.ts` handle plan and quiz flows.
- `convex/search.ts` and `convex/searchQueries.ts` handle search behavior.
- `convex/files.ts` provides file upload URLs and stored file metadata helpers.
- `convex/_generated/*` is auto-generated. Never edit it.

### Worker Structure
- `worker/index.ts` is the worker entry point. Do not modify it.
- `worker/userRoutes.ts` is the safe place for extra HTTP routes.
- `worker/core-utils.ts` is shared worker infrastructure. Do not modify it.

## Key Files
Frontend:
- `src/main.tsx` (router setup)
- `src/components/layout/AppLayout.tsx` (app shell)
- `src/components/layout/Navigation.tsx` (live navigation)
- `src/pages/*` (Home, Reader, Search, AI Chat, Reflection, Favorites, Plans, Quizzes, Settings)
- `src/components/reader/*` (Verse display + actions)
- `src/components/ai/*` (Chat, reflection, explain, usage banner)
- `src/contexts/AppContext.tsx` (language/theme/font size)
- `src/lib/i18n.ts` (translations + t())

Backend:
- `convex/schema.ts` (all tables)
- `convex/auth.ts` (auth configuration)
- `convex/content.ts` (books/chapters/verses)
- `convex/userProgress.ts` (highlights, bookmarks, notes, streaks, preferences)
- `convex/aiFeatures.ts` (AI orchestration: chat/reflection/explanation actions)
- `convex/chat.ts` (chat threads + messages)
- `convex/reflections.ts` (saved reflections)
- `convex/aiUsage.ts` (AI usage limits/tracking)
- `convex/readingPlans.ts` (plans + progress)
- `convex/quizzes.ts` (quizzes + results)
- `convex/search.ts` (AI keyword extraction / semantic search flow)
- `convex/searchQueries.ts` (full-text verse queries)
- `convex/files.ts` (file upload/storage helpers)

Content Import:
- `scripts/import-content.ts` (fetches source data and feeds seed functions)
- `convex/seed/importContent.ts` (inserts imported content + dev seed)

Worker:
- `worker/index.ts` **DO NOT MODIFY**
- `worker/userRoutes.ts` for extra API routes
- `worker/core-utils.ts` **DO NOT MODIFY**

## Content Generation Guide
**Seed receives content data, not URLs.** `scripts/import-content.ts` fetches source data and sends it to Convex seed functions.

- **Architecture:** Convex seed = pure DB insert (insertTextConfig, importBook). Script = fetch from URL, call Convex with data.
- **You choose the source:** When user says "Bible", "KJV", "Quran", etc., pick URL and run: `bun run import:content -- <URL> [textName]`. Suggested mappings:
  - Bible/KJV: `https://raw.githubusercontent.com/aruljohn/Bible-kjv/master`
  - Quran: tanzil.net or github Quran repos
  - Other: search for open JSON/API
- **Bootstrap:** `bun run dev` auto-seeds Genesis 1–3 + sample reading plan. No extra step.
- **Full import (optional):** For different source or full Bible, run `bun run import:content -- <sourceBaseUrl> [textName] [--quick]`.
- **Never generate scripture text** — fetch from URL via script only.

### 1) Configure text metadata
Insert into `textConfig`:
- `textName`: e.g., "Holy Bible", "Quran", "Torah"
- `language`: ISO code ("en", "es", "ar")
- `version`: optional translation
- `structureType`: "book-chapter-verse" or "surah-ayah"
- `rtlLanguage`: true for Arabic/Hebrew

### 2) Generate books
Insert into `books` with `orderIndex`, `chapterCount`, and optional `division`.

### 3) Generate chapters
Insert into `chapters` with chapter numbers and verse counts.

### 4) Generate verses
Insert into `verses` with verse text and optional `sectionTitle` or `footnotes`.

## Authentication
Convex Auth is preconfigured. Use it instead of inventing a parallel auth layer.

- Public auth helpers live in `convex/auth.ts`.
- UI auth components already exist: `src/components/SignInForm.tsx` and `src/components/SignOutButton.tsx`.
- Password auth already includes OTP email verification and password reset flows.
- `SignInForm` supports verified email/password auth and anonymous sign-in.
- Email flows require `ANDROMO_SMTP_URL` and `ANDROMO_SMTP_API_KEY` in the Convex backend environment.
- Signed-in state is commonly checked with `useConvexAuth()`.

Example:

```tsx
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

export function Example() {
  const { isAuthenticated } = useConvexAuth();
  const preferences = useQuery(
    api.userProgress.getUserPreferences,
    isAuthenticated ? {} : "skip",
  );

  return <div>{preferences?.language ?? "anonymous"}</div>;
}
```

## React + Convex Usage
Use the generated API from `@convex/_generated/api` and the standard Convex React hooks.

```tsx
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

export function Example() {
  const dailyVerse = useQuery(api.content.getDailyVerse);
  const savePreference = useMutation(api.userProgress.updateUserPreferences);

  return <div>{dailyVerse?.verseText}</div>;
}
```

Guidelines:
- Use `useQuery`, `useMutation`, and `useAction` from `convex/react`.
- Import function references from `@convex/_generated/api`.
- Use `"skip"` for conditional queries instead of branching hook calls.
- Never create or edit `convex/_generated/*` manually.

## UI Components
All shadcn components live in `src/components/ui/*`. Import and reuse them directly.

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
```

Rules:
- Do not rewrite existing shadcn components.
- Prefer composing existing `Card`, `Button`, `Input`, `Dialog`, `Tabs`, and `Sheet` primitives.
- Follow patterns already used in `HomePage.tsx`, `ReaderPage.tsx`, and the feature components.

## Styling — Use ONLY These Patterns
The template uses Tailwind + shadcn + CSS variables. Copy the patterns from existing pages rather than inventing a separate styling system.

Critical styling rules:
1. Do NOT add or modify new `@apply` rules in `src/index.css` unless absolutely necessary. Most page styling should stay in JSX `className`.
2. Safe utility patterns include `bg-background`, `text-foreground`, `text-muted-foreground`, `border`, `border-input`, `bg-primary`, `bg-muted`, `bg-card`, `grid`, `gap-4`, `p-4`, and `space-y-4`.
3. Use the existing display/body font setup and reader font size CSS variable instead of hardcoding a new font system.
4. When adding a new page, copy the layout and spacing patterns from `HomePage.tsx` or `ReaderPage.tsx`.

## Routing and Navigation
This template uses `createBrowserRouter`. Do not switch to `BrowserRouter`, `HashRouter`, or another router setup.

Routes are declared in `src/main.tsx`. Navigation lives in `src/components/layout/Navigation.tsx`.

To add a new route:
1. Create the page component in `src/pages/MyPage.tsx`
2. Import it in `src/main.tsx`
3. Add a child route to the existing router
4. Add a navigation item in `src/components/layout/Navigation.tsx`

Example route:

```tsx
{ path: "my-page", element: <MyPage /> },
```

Navigation rules:
- Use `Link`, `NavLink`, or `useNavigate` from `react-router-dom` for internal navigation.
- Do not use `<a href="...">` for internal app routes.
- The default app shell uses `Navigation.tsx`, not `app-sidebar.tsx`.
- `src/components/app-sidebar.tsx` is only an optional legacy reference if you switch the shell back to a sidebar layout.

Dynamic route example:

```tsx
{ path: "plans/:planId", element: <ReadingPlanDetailPage /> },
```

## Reading Plans
Create plans with `readingPlans` and `planDays`:
- `planId`, `name`, `description`, `durationDays`, `category`
- Each day includes one or more readings and optional reflection text
- Optional quizzes can be attached through `quizzes`

## AI Integration
Set `ANDROMO_AI_API_KEY` in Convex.

Features included:
- Chat coach
- Reflection generation
- Verse explanation
- Semantic search keyword extraction

Usage limits included by default:
- 5 chat messages per month
- 5 reflections per month

Anonymous users are tracked through a local storage ID for usage limiting.

## Anonymous vs Signed-in
- Anonymous users keep highlights, bookmarks, notes, and some preferences locally.
- Signed-in users sync their progress and history through Convex.
- Several pages intentionally branch behavior with `useConvexAuth()` and local storage fallbacks. Preserve that pattern.

## Convex Notes
- Run `bun run backend:deploy` after backend changes.
- `bun run dev` starts Convex dev and seeds starter content.
- `bun run import:content -- ...` imports a full text dataset.
- Logs from backend code are available through the runtime tooling.

## Convex Guidelines

### Function Syntax
Always use the object-based Convex function syntax with explicit `args` and `returns`.

```ts
import { query } from "./_generated/server";
import { v } from "convex/values";

export const example = query({
  args: {},
  returns: v.null(),
  handler: async () => {
    return null;
  },
});
```

### HTTP Endpoints
- Define Convex HTTP endpoints in `convex/http.ts`.
- Add extra Cloudflare Worker routes in `worker/userRoutes.ts`, not `worker/index.ts`.

### Function Registration
- Use `internalQuery`, `internalMutation`, and `internalAction` for private functions (not part of the public API).
- Use `query`, `mutation`, and `action` for public functions. Do NOT use them for sensitive internal logic.
- ALWAYS include argument validators for all Convex functions.

### Schema and Index Rules
- Keep all table definitions in `convex/schema.ts`.
- Include all indexed fields in the index name.
- Query indexes in the same field order they were defined.
- Use specific validators and avoid loose typing.
- Do not store unbounded lists as an array field inside a document. Create a separate table for child items with a foreign key.
- Separate high-churn operational data (e.g. heartbeats, online status) from stable profile data into dedicated tables.

### TypeScript Rules
- Prefer strict Convex types like `Id<"users">` instead of plain `string`.
- Use `api` for public functions and `internal` for internal ones.
- Use `Doc<"tableName">` from `./_generated/dataModel` for full document types.
- Use `QueryCtx`, `MutationCtx`, `ActionCtx` from `./_generated/server` for typing function contexts. NEVER use `any` for ctx.

### Query Rules
- Do NOT use `filter` in queries. Define an index in the schema and use `withIndex` instead.
- Default to bounded collections: use `.take()` or paginate instead of `.collect()`.
- Never use `.collect().length` to count rows. Maintain a denormalized counter document.
- Use `.unique()` for single-document queries (throws if multiple matches).
- Default ordering is ascending `_creationTime`. Use `.order('asc')` or `.order('desc')` to change.
- Mutations are transactions with limits. If a mutation needs to process more documents than fit in a single transaction, process a batch with `.take(n)` and schedule continuation with `ctx.scheduler.runAfter(0, api.myModule.myMutation, args)`.
- When using async iteration, use `for await (const row of query)` syntax instead of `.collect()` or `.take(n)`.

### Mutation Rules
- Use `ctx.db.replace` to fully replace a document (throws if not found).
- Use `ctx.db.patch` for shallow merge updates (throws if not found).

### Action Rules
- Always add `"use node";` to files with actions that use Node.js built-in modules.
- Never add `"use node";` to a file that also exports queries or mutations. Put the action in a separate file.
- `fetch()` is available in the default Convex runtime. No `"use node";` needed for fetch.
- Never use `ctx.db` inside an action. Actions do not have database access.

### Scheduling Rules
- Only use `crons.interval` or `crons.cron` methods (NOT `crons.hourly`, `crons.daily`, `crons.weekly`).
- Both methods take a FunctionReference. Do NOT pass the function directly.
- Define crons by declaring a top-level `crons` object, calling methods, and exporting as default:
    ```typescript
    import { cronJobs } from "convex/server";
    import { internal } from "./_generated/api";
    const crons = cronJobs();
    crons.interval("cleanup", { hours: 2 }, internal.crons.cleanup, {});
    export default crons;
    ```
- Always import `internal` from `_generated/api` even for functions in the same file.

### File Storage Rules
- `ctx.storage.getUrl()` returns a signed URL for a given file. Returns `null` if the file does not exist.
- Do NOT use the deprecated `ctx.storage.getMetadata`. Query the `_storage` system table instead.
- Convex storage stores items as `Blob` objects. Convert to/from Blob when using storage.
- For file uploads, use `ctx.storage.generateUploadUrl()` in a mutation, POST the file from the client, then save the returned storageId via another mutation.
- To get file metadata, query the `_storage` system table with `ctx.db.system.get`:
    ```typescript
    type FileMetadata = {
        _id: Id<"_storage">;
        _creationTime: number;
        contentType?: string;
        sha256: string;
        size: number;
    }
    const metadata: FileMetadata | null = await ctx.db.system.get(args.fileId);
    ```

## DO NOT MODIFY (will break or desync the app)
- `src/index.css` base Tailwind/shadcn variable setup
- `tailwind.config.js` shadcn color tokens
- `worker/index.ts`
- `worker/core-utils.ts`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/_generated/*`

## Optional Monetization (Placeholder)
You can add Stripe integration for premium AI access.
Suggested:
- AI Coach subscription ($4.99/mo)
- Upgrade button triggers Stripe Checkout
