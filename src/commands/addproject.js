const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../setup/setupServer');
const { buildProjectCardEmbed, buildSuccessEmbed, buildErrorEmbed, STATUS_CONFIG } = require('../utils/embedBuilder');

const PROJECTS_PATH = path.join(__dirname, '..', '..', 'config', 'projects.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addproject')
        .setDescription('Adiciona um novo projeto ao portfólio')
        .addStringOption(opt =>
            opt.setName('name').setDescription('Nome do projeto').setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('description').setDescription('Descrição breve').setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('status').setDescription('Status atual').setRequired(true)
                .addChoices(
                    { name: '🟢 Ativo', value: 'active' },
                    { name: '🟡 Em Desenvolvimento', value: 'development' },
                    { name: '🟠 Pausado', value: 'paused' },
                    { name: '⚪ Arquivado', value: 'archived' },
                )
        )
        .addStringOption(opt =>
            opt.setName('tech').setDescription('Tech stack (separado por vírgula)').setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('emoji').setDescription('Emoji do projeto (ex: 🤖)').setRequired(false)
        )
        .addStringOption(opt =>
            opt.setName('color').setDescription('Cor hex (ex: #FF5733)').setRequired(false)
        )
        .addStringOption(opt =>
            opt.setName('repo').setDescription('URL do repositório').setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const name = interaction.options.getString('name');
        const description = interaction.options.getString('description');
        const status = interaction.options.getString('status');
        const tech = interaction.options.getString('tech');
        const emoji = interaction.options.getString('emoji') || '📦';
        const color = interaction.options.getString('color') || '#7C3AED';
        const repo = interaction.options.getString('repo') || '';

        // Gera ID a partir do nome
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

        // Verifica duplicata
        const { projectsData } = loadConfig();
        if (projectsData.projects.find(p => p.id === id)) {
            const embed = buildErrorEmbed('Projeto já existe', `O projeto **${id}** já está no portfólio.`);
            return interaction.editReply({ embeds: [embed] });
        }

        // Cria objeto do projeto
        const newProject = {
            id,
            name,
            emoji,
            description,
            status,
            techStack: tech.split(',').map(t => t.trim()).filter(Boolean),
            color,
            repository: repo,
            features: [],
            createdAt: new Date().toISOString().split('T')[0],
        };

        // Salva no projects.json
        projectsData.projects.push(newProject);
        fs.writeFileSync(PROJECTS_PATH, JSON.stringify(projectsData, null, 2), 'utf-8');

        // Cria canal na categoria PROJECTS
        const guild = interaction.guild;
        const projectsCategory = guild.channels.cache.find(
            c => c.name.includes('PROJECTS') && c.type === ChannelType.GuildCategory
        );

        if (projectsCategory) {
            const statusCfg = STATUS_CONFIG[status];
            const newChannel = await guild.channels.create({
                name: id,
                type: ChannelType.GuildText,
                parent: projectsCategory.id,
                topic: `${emoji} ${description} | Status: ${statusCfg.label}`,
            });

            // Envia project card e pina
            const cardEmbed = buildProjectCardEmbed(newProject);
            const msg = await newChannel.send({ embeds: [cardEmbed] });
            await msg.pin().catch(() => {});
        }

        // Cria role do projeto
        await guild.roles.create({
            name: `${emoji} ${name}`,
            color,
            hoist: false,
            reason: `Portfolio Bot - novo projeto: ${name}`,
        }).catch(() => {});

        const successEmbed = buildSuccessEmbed(
            'Projeto adicionado!',
            `**${emoji} ${name}** foi adicionado ao portfólio.\n\n` +
            `📂 Canal: **#${id}**\n` +
            `🎭 Role: **${emoji} ${name}**\n` +
            `${STATUS_CONFIG[status].emoji} Status: **${STATUS_CONFIG[status].label}**`
        );

        await interaction.editReply({ embeds: [successEmbed] });
    },
};
