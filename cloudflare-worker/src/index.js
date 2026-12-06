import { EMBED, MESSAGE } from "./message.js";

const DISCORD_API = "https://discord.com/api/v10";
const USER_AGENT =
  "DiscordBot (https://github.com/comradeonboard/AsterShieldBot, 1.0)";

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(postMessage(env));
  },

  async fetch() {
    return new Response(
      "Aster Shield repeater is running. The safety notice posts every hour.\n",
      {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      },
    );
  },
};

async function send(env, payload) {
  const response = await fetch(
    `${DISCORD_API}/channels/${env.CHANNEL_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    console.error(`Discord API returned ${response.status}: ${body}`);
  }

  return response;
}

async function postMessage(env) {
  if (!env.DISCORD_TOKEN) {
    console.error("DISCORD_TOKEN secret is missing.");
    return;
  }

  if (!env.CHANNEL_ID) {
    console.error("CHANNEL_ID variable is missing.");
    return;
  }

  // Preferred: a styled embed with the Aster light-brown accent bar.
  const embedded = await send(env, {
    embeds: [EMBED],
    allowed_mentions: { parse: [] },
  });

  if (embedded.ok) {
    console.log(`Posted safety notice (embed) at ${new Date().toISOString()}.`);
    return;
  }

  // Fallback: if the bot lacks "Embed Links", post the same text as a plain
  // message so the safety notice never stops going out.
  if (embedded.status === 403) {
    console.warn("Missing Embed Links; falling back to plain text.");
    const text = await send(env, {
      content: MESSAGE,
      allowed_mentions: { parse: [] },
    });
    if (text.ok) {
      console.log(
        `Posted safety notice (text fallback) at ${new Date().toISOString()}.`,
      );
    }
    return;
  }
}
