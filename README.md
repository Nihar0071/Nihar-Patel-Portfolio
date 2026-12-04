# Nihar Patel — portfolio

Astro site in a blueprint style: Graphite (dark) and Paper (light) themes, a case study per project, a Markdown blog, and a live view counter (Netlify Function + Netlify Blobs).

```bash
npm install
npm run dev
```

## Updating

| What | Where |
|---|---|
| Home page: experience, papers, education | `src/pages/index.astro` |
| Tech stack logos | `src/data/stack.json` |
| View counter | `netlify/functions/views.mjs` (only runs on Netlify) |
| A project card and its case study | `src/content/cases/*.md` |
| A blog post | add `src/content/blog/my-post.md` (remove `draft: true`) |
| Link a case to its blog post | set `post: my-post` in the case file |
| Résumé link | add `public/resume.pdf` (a copy without a phone number) |

"Writing" links appear on the site once at least one post is published.
