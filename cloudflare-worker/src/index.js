import { MESSAGE } from "./message.js";

const DISCORD_API = "https://discord.com/api/v10";

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(postMessage(env));
  },

  async fetch() {
    return new Response(
      "Aster Shield Discord Bot is running. The safety notice posts every hour.\n",
      {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      },
    );
  },
};

async function postMessage(env) {
  if (!env.DISCORD_TOKEN) {
    console.error("DISCORD_TOKEN secret is missing.");
    return;
  }

  if (!env.CHANNEL_ID) {
    console.error("CHANNEL_ID variable is missing.");
    return;
  }

  const response = await fetch(
    `${DISCORD_API}/channels/${env.CHANNEL_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent":
          "DiscordBot (https://github.com/comradeonboard/aster-shield-discord-bot, 1.0)",
      },
      body: JSON.stringify({
        content: MESSAGE,
        allowed_mentions: { parse: [] },
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    console.error(`Discord API returned ${response.status}: ${body}`);
    return;
  }

  console.log(`Posted safety notice at ${new Date().toISOString()}.`);
}
