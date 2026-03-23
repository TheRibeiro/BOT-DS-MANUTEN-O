const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setupServer } = require('../setup/setupServer');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Configura o servidor do portfólio completo')
        .addBooleanOption(opt =>
            opt.setName('clean')
                .setDescription('Limpar canais/roles existentes antes de criar (cuidado!)')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const clean = interaction.options.getBoolean('clean') ?? false;
        const guild = interaction.guild;

        if (!guild) {
            return interaction.editReply('❌ Este comando só funciona em um servidor.');
        }

        try {
            await setupServer(guild, interaction, clean);
        } catch (error) {
            console.error('Erro no setup:', error);
            await interaction.editReply('❌ Erro durante o setup: ' + error.message);
        }
    },
};
