# Kelly’s Arcade on Cloudflare Free

The portfolio stays on GitHub Pages. Without a Worker URL the arcade keeps its top 20 runs and player counts in the current browser. It never uploads past local records. The global leaderboard keeps one best Classic result per browser per game.

## One-time setup

Use a Cloudflare Free account and Node 22 or newer. Run these commands in PowerShell from either the repository root or the arcade-api folder.

```powershell
if (Test-Path -LiteralPath ./arcade-api/wrangler.example.jsonc) {
  Set-Location -LiteralPath ./arcade-api
}
if (-not (Test-Path -LiteralPath ./wrangler.example.jsonc)) {
  throw "Open PowerShell in the portfolio repository or its arcade-api folder."
}
if (-not (Test-Path -LiteralPath ./wrangler.jsonc)) {
  Copy-Item -LiteralPath ./wrangler.example.jsonc -Destination ./wrangler.jsonc
}
npx.cmd wrangler@4 login
npx.cmd wrangler@4 d1 list
```

If the list already includes kelly-arcade, use its existing UUID and skip creation. Otherwise run

```powershell
npx.cmd wrangler@4 d1 create kelly-arcade
```

If prompted to add a binding automatically, decline. The copied configuration already has a DB binding. Replace REPLACE_WITH_DATABASE_ID in wrangler.jsonc with the returned database ID. Check the allowed origins in worker.js if your domain changes.

```powershell
npx.cmd wrangler@4 d1 execute kelly-arcade --remote --file=./schema.sql
npx.cmd wrangler@4 deploy
```

In the portfolio repository open Settings → Secrets and variables → Actions → Variables. Create the repository variable VITE_ARCADE_URL with the full public HTTPS workers.dev URL from deploy. Never put an API token here. Run the Deploy portfolio to GitHub Pages workflow on main once the changes are merged.

On the published site, open Games → Leaderboard and confirm it says Global top 20. Start a round and reopen the board to see the player count. A second browser profile should add one player. Localhost uses local results by default.

## Behavior and limitations

- A first move in either mode counts once per browser per game. No visit or idle activity pings are needed.
- The browser generates a random identifier and sends it to the Worker. D1 stores its per-game hash. Clearing storage or changing devices can add another player. Shared profiles count as one. Nicknames and winning scores are public.
- The Worker checks input and bounds, but trusts client gameplay. This is a casual leaderboard. Origin filtering does not prevent fabricated requests. Add rate limiting and server verification before running competitions.
- Failed submissions stay local. A board read failure shows local rankings. Reopen the leaderboard to refresh.
- Run `node --test arcade-api/worker.test.js src/components/gameRules.test.js` from the repository root with Node 24 to test against in-memory SQLite.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [Wrangler D1 commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/)
