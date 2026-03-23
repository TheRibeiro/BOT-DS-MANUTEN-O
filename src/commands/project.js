const { SlashCommandBuilder } = require('discord.js');
const { loadConfig } = require('../setup/setupServer');
const { buildProjectCardEmbed, buildErrorEmbed } = require('../utils/embedBuilder');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('project')
        .setDescription('Mostra detalhes de um projeto específico')
        .addStringOption(opt =>
            opt.setName('name')
                .setDescription('Nome/ID do projeto (ex: email-filter-bot)')
                .setRequired(true)
                .setAutocomplete(true)
        ),

    async execute(interaction) {
        const name = interaction.options.getString('name').toLowerCase();
        const { projectsData } = loadConfig();

        const project = projectsData.projects.find(
            p => p.id === name || p.name.toLowerCase() === name
        );

        if (!project) {
            const available = projectsData.projects.map(p => `\`${p.id}\``).join(', ');
            const embed = buildErrorEmbed(
                'Projeto não encontrado',
                `Não encontrei o projeto **${name}**.\n\nProjetos disponíveis: ${available}`
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        const embed = buildProjectCardEmbed(project);
        await interaction.reply({ embeds: [embed] });
    },

    async autocomplete(interaction) {
        const focused = interaction.options.getFocused().toLowerCase();
        const { projectsData } = loadConfig();

        const choices = projectsData.projects
            .filter(p => p.id.includes(focused) || p.name.toLowerCase().includes(focused))
            .slice(0, 25)
            .map(p => ({ name: `${p.emoji} ${p.name}`, value: p.id }));

        await interaction.respond(choices);
    },
};
