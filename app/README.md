# 🦃 The Friendsgiving Games

TV game-show app: React + Vite + Framer Motion, served by a small FastAPI server as a Databricks App.

## Edit content
Everything (questions, words, Feud boards, image answers) is in `web/src/content.ts`.
Blur images live in `web/public/images/blur/`.

## Build
```
./build.sh            # builds web/ and assembles ./deploy (app.py + app.yaml + static/)
```

## Run locally / offline fallback
```
cd deploy/static && python3 -m http.server 8000   # then open http://localhost:8000
```
(or `cd web && npm run dev` while editing)

## Deploy to Databricks Apps
```
databricks apps create friendsgiving-games -p <profile>
databricks workspace mkdirs /Workspace/Users/<you>/friendsgiving-games -p <profile>
databricks sync deploy /Workspace/Users/<you>/friendsgiving-games -p <profile> --full
databricks apps deploy friendsgiving-games --source-code-path /Workspace/Users/<you>/friendsgiving-games -p <profile>
```

## Host controls
`?` help · `H` home · `Space` pause blur / start-stop timer · `Enter` reveal · `→/←` next/prev ·
`1–6` / `X` Feud reveal / strike · `Q/W` Team 1 ±1 · `O/P` Team 2 ±1 · `M` mute · `F` fullscreen

Scores and progress are saved in the browser, so a refresh is safe. Use "New game" on Home to reset.
