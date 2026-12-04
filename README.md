# Nihar Patel — portfolio

Astro site. Light and Tide themes, one page-by-page story on the home page, a full report per case, and a Markdown blog.

```bash
npm install
npm run dev
```

## Updating

| What | Where |
|---|---|
| Home page story, "Now", path | `src/pages/index.astro` |
| A case (home summary and full report) | `src/content/cases/*.md` |
| A blog post | add `src/content/blog/my-post.md` (remove `draft: true`) |
| Link a case to its blog post | set `post: my-post` in the case file |
| Résumé link | add `public/resume.pdf` (a copy without a phone number) |

"Writing" links appear on the site once at least one post is published.
