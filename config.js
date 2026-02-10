import "dotenv/config";

export default {
    token: process.env.DISCORD_BOT_TOKEN,
    guildId: process.env.DISCORD_GUILD_ID,
    serverIp: process.env.MINECRAFT_SERVER_IP_ADRESS,
    serverPort: process.env.MINECRAFT_SERVER_PORT,
    statusInterval: process.env.STATUS_POLL_INTERVAL,
};
