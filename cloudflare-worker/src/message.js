// Aster brand light brown (from the official logo gradient #FFEDCE -> #E6BC8B).
export const ASTER_BROWN = 0xe6bc8b;

export const EMBED = {
  title: "🛡️ ASTER SHIELD | COMMUNITY SAFETY NOTICE",
  description: [
    "Your safety matters. Please read and follow these important security guidelines:",
    "",
    "🔹 **Beware of Scammers:** Never share your passwords, OTPs, seed phrases or private keys with anyone.",
    "🔹 **Watch Out for Impersonators:** Scammers may pretend to be Aster team members, admins or moderators.",
    "🔹 **No Admin DMs:** Our admins and moderators will NEVER DM you first to offer support, request funds or ask for sensitive information.",
    "🔹 **Complete Verification:** Make sure you complete the server verification process to access the community.",
    "🔹 **Stay Alert:** Don't click suspicious links or connect your wallet to untrusted websites.",
    "",
    "If you receive a suspicious message, report it to the moderation team through an official channel.",
    "",
    "**Stay alert. Stay verified. Stay safe.**",
  ].join("\n"),
  color: ASTER_BROWN,
  footer: { text: "Aster Africa Team" },
};

// Plain-text fallback (kept for any non-embed caller).
export const MESSAGE = `${EMBED.title}\n\n${EMBED.description}`;
