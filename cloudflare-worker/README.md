# Cloudflare Worker version

This is the **0-budget always-on** version. Cloudflare runs the scheduled task,
so your own computer does not need to stay on.

It uses a free Cloudflare Workers Cron Trigger:

- runs every 30 minutes
- free plan includes 5 cron triggers and 100,000 requests per day
- no credit card or server required
- sends the notice as the **Aster Shield** bot using the bot token

## One-time setup

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. Open a terminal in this folder:

```bash
cd ~/discord-repeater/cloudflare-worker
npm install
npx wrangler login
```

3. Save the bot token as an encrypted Cloudflare secret:

```bash
npx wrangler secret put DISCORD_TOKEN
```

Paste the token when prompted. It is stored by Cloudflare, not in the repository.

4. Deploy:

```bash
npm run deploy
```

That’s it. The cron trigger starts running on Cloudflare’s servers every 30
minutes, even when your PC is off.

## Test the scheduled handler locally

Create `.dev.vars` from the example and add the token:

```bash
cp .dev.vars.example .dev.vars
nano .dev.vars
```

Then:

```bash
npm run dev
```

In another terminal, trigger the scheduled handler:

```bash
curl "http://localhost:8787/__scheduled?cron=*/30+*+*+*+*"
```

A message should appear in the configured Discord channel. Stop the local server
with `Ctrl+C` afterward.

## Change the message or interval

- Message: edit `src/message.js`, then run `npm run deploy`.
- Channel: edit `CHANNEL_ID` in `wrangler.toml`, then run `npm run deploy`.
- Interval: edit the cron expression in `wrangler.toml`, then run `npm run deploy`.

The cron expression `*/30 * * * *` means every 30 minutes. Cloudflare cron
triggers use UTC, but a fixed interval is the same regardless of timezone.

## Security

The bot token belongs in a Cloudflare secret, never in `wrangler.toml` or Git.
If a token is ever posted in chat or committed to a repository, reset it in the
Discord Developer Portal and save the new one with:

```bash
npx wrangler secret put DISCORD_TOKEN
```
