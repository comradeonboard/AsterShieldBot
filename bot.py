import asyncio
import json
import logging
import os
from pathlib import Path

import discord
from discord.ext import commands, tasks
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
log = logging.getLogger("discord-repeater")

TOKEN = os.getenv("DISCORD_TOKEN", "").strip()

with open(BASE_DIR / "config.json", encoding="utf-8") as config_file:
    config = json.load(config_file)

CHANNEL_ID = int(config["channel_id"])
MESSAGE = str(config["message"])
INTERVAL_MINUTES = int(config.get("interval_minutes", 10))
SEND_ON_START = bool(config.get("send_on_start", False))

if not TOKEN:
    raise SystemExit("Missing DISCORD_TOKEN. Copy .env.example to .env and add your bot token.")

if CHANNEL_ID <= 0:
    raise SystemExit("Set a real channel_id in config.json.")

if INTERVAL_MINUTES <= 0:
    raise SystemExit("interval_minutes must be greater than 0.")

intents = discord.Intents.default()
bot = commands.Bot(command_prefix="!", intents=intents)


async def get_target_channel():
    """Return the configured channel, fetching it if it is not cached yet."""
    channel = bot.get_channel(CHANNEL_ID)
    if channel is not None:
        return channel

    try:
        return await bot.fetch_channel(CHANNEL_ID)
    except discord.NotFound:
        log.error("Channel %s does not exist, or the bot cannot see it.", CHANNEL_ID)
    except discord.Forbidden:
        log.error("The bot lacks permission to view channel %s.", CHANNEL_ID)
    except discord.HTTPException as exc:
        log.error("Could not fetch channel %s: %s", CHANNEL_ID, exc)

    return None


async def send_repeat_message():
    channel = await get_target_channel()
    if channel is None:
        return

    # Styled embed with the Aster light-brown accent bar (#E6BC8B).
    embed = discord.Embed(description=MESSAGE, color=0xE6BC8B)

    try:
        await channel.send(embed=embed)
        log.info("Posted scheduled notice in #%s.", getattr(channel, "name", CHANNEL_ID))
    except discord.Forbidden:
        log.error("The bot lacks Send Messages permission in channel %s.", CHANNEL_ID)
    except discord.HTTPException as exc:
        log.error("Failed to send the message: %s", exc)


@tasks.loop(minutes=INTERVAL_MINUTES)
async def repeat_message():
    await send_repeat_message()


@repeat_message.before_loop
async def before_repeat_message():
    await bot.wait_until_ready()

    # tasks.loop runs its first iteration immediately. If the user does not
    # want an immediate post, wait one full interval before the first one.
    if not SEND_ON_START:
        await asyncio.sleep(INTERVAL_MINUTES * 60)


@bot.event
async def on_ready():
    log.info("Logged in as %s (ID: %s).", bot.user, bot.user.id)

    if not repeat_message.is_running():
        repeat_message.start()

    log.info(
        "Reposting every %s minute(s) in channel %s.",
        INTERVAL_MINUTES,
        CHANNEL_ID,
    )


if __name__ == "__main__":
    bot.run(TOKEN)
