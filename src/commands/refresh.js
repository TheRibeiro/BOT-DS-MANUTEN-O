const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { loadConfig } = require('../setup/setupServer');
const { buildProjectCardEmbed, buildSuccessEmbed, STATUS_CONFIG } = require('../utils/embedBuilder');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
    data: new SlashCommandBuilder()
        .setName('refresh')
        .setDescription('Sincroniza canais com o projects.json (cria os faltantes)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const guild = interaction.guild;
        const { projectsData, serverTemplate } = loadConfig();
        const { projects } = projectsData;

        // Encontra a categoria PROJECTS
        const projectsCategory = guild.channels.cache.find(
            c => c.name.includes('PROJECTS') && c.type === ChannelType.GuildCategory
        );

        if (!projectsCategory) {
            return interaction.editReply('❌ Categoria PROJECTS não encontrada. Execute `/setup` primeiro.');
        }

        let created = 0;
        let updated = 0;

        for (const project of projects) {
            const existingChannel = guild.channels.cache.find(
                c => c.name === project.id && c.parentId === projectsCategory.id
            );

            if (!existingChannel) {
                // Cria canal que falta
                const statusCfg = STATUS_CONFIG[project.status];
                const newChannel = await guild.channels.create({
                    name: project.id,
                    type: ChannelType.GuildText,
                    parent: projectsCategory.id,
                    topic: `${project.emoji} ${project.description} | Status: ${statusCfg.label}`,
                });

                const cardEmbed = buildProjectCardEmbed(project);
                const msg = await newChannel.send({ embeds: [cardEmbed] });
                await msg.pin().catch(() => {});
                created++;
                await sleep(500);
            } else {
                // Atualiza topic do canal existente
                const statusCfg = STATUS_CONFIG[project.status];
                const newTopic = `${project.emoji} ${project.description} | Status: ${statusCfg.label}`;
                if (existingChannel.topic !== newTopic) {
                    await existingChannel.setTopic(newTopic).catch(() => {});
                    updated++;
                }
            }

            // Garante que o role existe
            const roleName = `${project.emoji} ${project.name}`;
            const roleExists = guild.roles.cache.find(r => r.name === roleName);
            if (!roleExists) {
                await guild.roles.create({
                    name: roleName,
                    color: project.color,
                    hoist: false,
                    reason: `Portfolio Bot refresh - ${project.name}`,
                }).catch(() => {});
            }
        }

        const embed = buildSuccessEmbed(
            'Refresh completo!',
            `📂 Canais criados: **${created}**\n` +
            `🔄 Canais atualizados: **${updated}**\n` +
            `📋 Total de projetos: **${projects.length}**`
        );

        await interaction.editReply({ embeds: [embed] });
    },
};
