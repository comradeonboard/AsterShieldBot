# AsterShieldBot

Posts the Aster Shield safety notice to a Discord channel every hour.

Repository: <https://github.com/comradeonboard/AsterShieldBot>

## Current setup

The always-on version is in [`cloudflare-worker/`](cloudflare-worker/README.md). It runs on Cloudflare Workers' free cron trigger every hour, so it keeps posting even when your PC is off.

The Python bot (`bot.py`) is kept as a local/testing version.

## Local Python version

### 1. Create the Discord bot

1. Go to <https://discord.com/developers/applications> and click **New Application**.
2. Open the **Bot** tab and click **Reset Token**. Copy the token.
3. Keep the token private. Anyone with it can control the bot.
4. Set the bot avatar (optional):
   - In the **Bot** tab, click **Avatar**, and upload `aster_bot.jpeg` from this folder.
5. Invite the bot to your server:
   - **OAuth2 → URL Generator**
   - Scopes: `bot`
   - Bot permissions: **View Channels** and **Send Messages**
   - Open the generated URL and select your server.

You do **not** need the Message Content intent for this bot, because it only sends messages and does not read them.

### 2. Get the channel ID

In Discord:

1. **User Settings → Advanced → Developer Mode** → enable it.
2. Right-click the target channel → **Copy Channel ID**.

It will look like a long number, for example `123456789012345678`.

### 3. Configure

```bash
cd ~/discord-repeater
cp .env.example .env
nano .env
```

Put the bot token after `DISCORD_TOKEN=`.

Then edit `config.json`:

```json
{
  "channel_id": 123456789012345678,
  "message": "Your message here",
  "interval_minutes": 60,
  "send_on_start": true
}
```

- `channel_id`: the channel where the message should be posted.
- `message`: the text to repeat. Use `\n` inside the JSON string for a new line.
- `interval_minutes`: how often to post. 60 is safe.
- `send_on_start`: `true` posts once immediately, then every hour. Set to `false` if you want the first post after 1 hour.

### 4. Install and run

```bash
cd ~/discord-repeater
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python bot.py
```

Stop it with `Ctrl+C`.

## Keeping the local Python version online

A local bot only posts while the Python process is running. To keep this version online, use a machine that stays on, such as a Raspberry Pi, a VPS, or an always-on PC. For the current 24/7 deployment, use the Cloudflare Worker in [`cloudflare-worker/`](cloudflare-worker/README.md).

For a simple always-on setup on Linux, create a systemd service:

```ini
# ~/.config/systemd/user/discord-repeater.service
[Unit]
Description=AsterShieldBot
After=network-online.target
Wants=network-online.target

[Service]
WorkingDirectory=%h/discord-repeater
ExecStart=%h/discord-repeater/.venv/bin/python %h/discord-repeater/bot.py
Restart=on-failure
RestartSec=10

[Install]
WantedBy=default.target
```

Then:

```bash
systemctl --user daemon-reload
systemctl --user enable --now discord-repeater
systemctl --user status discord-repeater
journalctl --user -u discord-repeater -f
```

If you need it to keep running after you log out:

```bash
sudo loginctl enable-linger "$USER"
```

## Notes

- Discord throttles spam. One message every hour is fine; do not set very short intervals.
- If the bot cannot post, check that it has **View Channels** and **Send Messages** in that specific channel.
- If you only need one-way announcements, a Discord webhook can also work, but a bot is easier to extend later.
