const { buildWelcomeEmbed, buildProjectCardEmbed } = require('../utils/embedBuilder');

async function sendWelcome(guild, portfolio, projects, projectChannels) {
    // Envia embed de boas-vindas no #welcome
    const welcomeChannel = guild.channels.cache.find(
        c => c.name === 'welcome' && c.isTextBased()
    );

    if (welcomeChannel) {
        // Limpa mensagens antigas do bot
        const messages = await welcomeChannel.messages.fetch({ limit: 20 });
        const botMessages = messages.filter(m => m.author.id === guild.client.user.id);
        for (const msg of botMessages.values()) {
            await msg.delete().catch(() => {});
        }

        const welcomeEmbed = buildWelcomeEmbed(portfolio, projects);
        await welcomeChannel.send({ embeds: [welcomeEmbed] });
    }

    // Envia project card em cada canal de projeto
    for (const { channelId, projectId } of projectChannels) {
        const channel = guild.channels.cache.get(channelId);
        const project = projects.find(p => p.id === projectId);
        if (!channel || !project || !channel.isTextBased()) continue;

        // Limpa cards antigos do bot
        const messages = await channel.messages.fetch({ limit: 10 });
        const botPins = messages.filter(m => m.author.id === guild.client.user.id);
        for (const msg of botPins.values()) {
            await msg.delete().catch(() => {});
        }

        const cardEmbed = buildProjectCardEmbed(project);
        const cardMsg = await channel.send({ embeds: [cardEmbed] });
        await cardMsg.pin().catch(() => {});
    }
}

module.exports = sendWelcome;
