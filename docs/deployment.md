# Deployment

One repository, two Vercel projects, one Neon database.

```
Browser -> kanbun-web  /api/*  --rewrite-->  kanbun-api  -->  Neon
```

Build commands and the API region (Singapore, `sin1`) are already set in each app's
`vercel.json`. Deploy the API first, because the web build needs its URL.

## 1. Neon

1. Create a project at <https://console.neon.tech> in **AWS Asia Pacific (Singapore)**.
2. Open **Connect** and copy two connection strings:
   - with connection pooling (host contains `-pooler`): `DATABASE_URL`
   - without connection pooling: `DIRECT_URL`
3. Create a second branch named `preview` and copy its two strings as well.

If you choose another region, change `regions` in `apps/api/vercel.json` to match.

## 2. API project

1. On <https://vercel.com/new>, import `dn_w_kanbun`.
2. Project name: `kanbun-api`. Root Directory: `apps/api`. Framework: **NestJS**.
   Leave the build settings unchanged.
3. Add environment variables, with `preview` branch values for the Preview environment:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | pooled string |
   | `DIRECT_URL` | direct string |

4. Deploy, then open `https://<api-domain>/api/health`. Expected: `{"status":"ok"}`.

## 3. Web project

1. Import the same repository again.
2. Project name: `kanbun-web`. Root Directory: `apps/web`. Framework: **Next.js**.
3. Add `API_URL` with the API's production address: `https://`, no trailing slash, no `/api`.
4. Deploy, then open `https://<web-domain>/api/health`. Expected: `{"status":"ok"}`.

`API_URL` is read at build time. Redeploy the web project after changing it.

## 4. Database migrations

Migrations are never run by a deployment. When `apps/api/prisma/migrations` changes, run this
from `apps/api` before deploying the API:

```bash
read -rs "DIRECT_URL?Direct connection string: " && export DIRECT_URL
pnpm exec prisma migrate deploy
unset DIRECT_URL
```

The prompt syntax is for zsh. Typing the string at the prompt keeps it out of shell history.

## Troubleshooting

| Symptom | Check |
|---|---|
| Web build: `API_URL is required` | Add `API_URL` to that environment and redeploy |
| `/api/health` returns 500 | `DATABASE_URL` on the API project, then its runtime logs |
| API works, web `/api/health` returns 404 | `API_URL` must not end in `/api` |
| `Cannot find module '@kanbun/contracts'` | A Build Command set in the dashboard may be replacing `vercel.json` |
