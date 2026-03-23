const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member) {
        const guild = member.guild;

        // Procura o canal de boas-vindas
        const welcomeChannel = guild.channels.cache.find(
            c => c.name === 'welcome' && c.isTextBased()
        );

        if (!welcomeChannel) return;

        // Conta membros (exclui bots)
        const memberCount = guild.members.cache.filter(m => !m.user.bot).size;

        const embed = new EmbedBuilder()
            .setColor(0x7C3AED)
            .setTitle('👋 Novo membro chegou!')
            .setDescription(
                `Bem-vindo(a) ao servidor, ${member}! 🎉\n\n` +
                `Você é o membro **#${memberCount}** da comunidade.\n\n` +
                `📂 Explore os canais de projetos e use **/portfolio** para ver o portfólio completo.\n` +
                `💬 Use **/project <nome>** para ver detalhes de um projeto específico.`
            )
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
            .addFields(
                {
                    name: '🔗 Links úteis',
                    value: '`/portfolio` — Ver todos os projetos\n`/project <nome>` — Detalhes de um projeto',
                    inline: false,
                }
            )
            .setFooter({ text: `${guild.name} • Portfólio Bot`, iconURL: guild.iconURL() ?? undefined })
            .setTimestamp();

        await welcomeChannel.send({
            content: `> ${member} acabou de entrar no servidor!`,
            embeds: [embed],
        });
    },
};
