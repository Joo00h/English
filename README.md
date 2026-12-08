# Speak First

A standalone Speak First prototype using a Vercel serverless function and the OpenAI Responses API.

## What is included

- `index.html`: responsive speaking-practice interface
- `api/review.js`: server-side OpenAI feedback endpoint
- `vercel.json`: Vercel routing/configuration

## Deploy (recommended: Vercel)

1. Create a GitHub repository and upload these files, keeping the `api` folder.
2. Sign in to Vercel and choose **Add New → Project**, then import the repository.
3. In the Vercel project, open **Settings → Environment Variables**.
4. Add `OPENAI_API_KEY` with your own OpenAI API key. Do not put the key in `index.html` or commit it to GitHub.
5. Optionally add `OPENAI_MODEL` if you want to use a different model available to your API account. The default in this project is `gpt-6.2-astra`.
6. Deploy. Vercel will provide a `*.vercel.app` URL. Test the AI review before connecting a custom domain.
7. To use your own domain, open **Settings → Domains** in Vercel and follow the DNS instructions.

## Local development

Install the Vercel CLI, then run:

```bash
npm install -g vercel
vercel dev
```

Add an `.env.local` file in the project root:

```text
OPENAI_API_KEY=your_key_here
```

Do not share or upload `.env.local`.

## Important limitations / setup

- AI review requires a valid OpenAI API key and API billing/usage access. ChatGPT subscriptions do not automatically include API usage.
- Browser speech recognition availability varies by browser and device. If unavailable or permission is denied, the page offers a text-entry fallback; iOS keyboard dictation can be used in that field.
- The final iOS shortcut action is a handoff to a Shortcut named `Unlock Instagram`. Create that Shortcut on the iPhone and configure its actions/permissions. The page cannot independently override iOS app-launch restrictions or force an app to open.
- The initial prototype retains the original Instagram-oriented shortcut name. The YouTube shortcut can be added as a second explicit unlock choice in a later iteration.
- No answer history is stored by this prototype.
