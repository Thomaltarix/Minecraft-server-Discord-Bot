import "dotenv/config";
import {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    ActivityType,
    EmbedBuilder,
    Events
} from "discord.js";
import { status } from "minecraft-server-util";
import config from "./config.js";

const client = new Client({
    intents: [GatewayIntentBits.Guilds],
});

let lastOnline = null;

async function updateStatus() {
    try {
        const res = await status(config.serverIp, config.serverPort);
        const online = res.players.online;

        if (online !== lastOnline) {
            lastOnline = online;
            client.user.setActivity(
                `🟢 ${online} player${online > 1 ? "s" : ""}`,
                { type: ActivityType.Playing }
            );
        }
    } catch {
        client.user.setActivity("🔴 Server offline");
    }
}

client.once(Events.ClientReady, () => {
    console.log(`✅ Bot connecté : ${client.user.tag}`);
    updateStatus();
    setInterval(updateStatus, config.statusInterval);
});

client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== "online") return;

    try {
        const res = await status(config.serverIp, config.serverPort);
        const online = res.players.online;

        const players =
            res.players.sample?.map(p => `• ${p.name}`).join("\n") ||
            "*No players online*";

        const embed = new EmbedBuilder()
            .setTitle("🎓 Cobblemon Academy")
            .setColor(0x2ecc71)
            .setDescription(`🟢 **${online} player(s) online**`)
            .addFields({
                name: "👥 Online players",
                value: players,
            })
            .setFooter({ text: "Real-time data" })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    } catch {
        const embed = new EmbedBuilder()
            .setTitle("🎓 Cobblemon Academy")
            .setColor(0xe74c3c)
            .setDescription("🔴 Server offline or unreachable")
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
});

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {
    const app = await rest.get(Routes.oauth2CurrentApplication());

    await rest.put(
        Routes.applicationGuildCommands(app.id, config.guildId),
        {
            body: [
                {
                    name: "online",
                    description: "Show online players",
                },
            ],
        }
    );

    client.login(config.token);
})();
