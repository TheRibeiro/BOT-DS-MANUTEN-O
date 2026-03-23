const { SlashCommandBuilder } = require('discord.js');
const { loadConfig } = require('../setup/setupServer');
const { buildPortfolioOverviewEmbed } = require('../utils/embedBuilder');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('portfolio')
        .setDescription('Mostra o portfólio completo de projetos'),

    async execute(interaction) {
        const { projectsData } = loadConfig();
        const embed = buildPortfolioOverviewEmbed(projectsData.portfolio, projectsData.projects);

        await interaction.reply({ embeds: [embed] });
    },
};
