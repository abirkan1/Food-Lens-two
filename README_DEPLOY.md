
# Food-Lens AI — Vercel Deploy Notes

This is the Google AI Studio export (Vite + React). Deploy to Vercel:

1. Create a new GitHub repo and upload these files as the repository **root**.
2. In Vercel → New Project → import this repo.
3. Framework: **Vite** (autodetected). Build command: `npm run build`. Output: `dist`.
4. In Vercel Project → **Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your key
5. Redeploy. The app will build with your key and run fully client-side.
