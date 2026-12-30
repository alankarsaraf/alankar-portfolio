# Setting up the admin panel

## On your computer
1. Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` (12+ characters).
2. Run `npm run dev` and open http://localhost:3000/admin
3. Edits save straight to `content/site.json`. Uploads go to `public/uploads`.

## Online (Vercel)
1. Push this project to a GitHub repo and import it in Vercel.
2. On GitHub: Settings, Developer settings, Fine-grained tokens. Give the token access to this one repo only, with Contents set to "Read and write". Note its expiry date.
3. In Vercel, add `ADMIN_PASSWORD`, `GITHUB_REPO`, `GITHUB_TOKEN` and `GITHUB_BRANCH` for Production, then redeploy.
4. Open `/admin` on your live address. Each save is a commit, and Vercel rebuilds the site from it.

## Contact form
Add `RESEND_API_KEY` in Vercel (Settings, Environment Variables) and redeploy to get messages by email. Resend's test sender only delivers to the email of your own Resend account, so that must match the email in Profile. Without the key, the form offers Gmail or the visitor's email app instead.

## Good to know
- After editing online, run `git pull` before you change code on your computer.
- To undo an edit, revert its commit on GitHub.
- Drafts are hidden from visitors, but anyone who can read the repo can read them. Keep the repo private.
