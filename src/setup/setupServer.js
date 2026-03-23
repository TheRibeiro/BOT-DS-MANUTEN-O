const fs = require('fs');
const path = require('path');
const createRoles = require('./createRoles');
const createCategories = require('./createCategories');
const sendWelcome = require('./sendWelcome');

function loadConfig() {
    const projectsPath = path.join(__dirname, '..', '..', 'config', 'projects.json');
    const templatePath = path.join(__dirname, '..', '..', 'config', 'server-template.json');

    const projectsData = JSON.parse(fs.readFileSync(projectsPath, 'utf-8'));
    const serverTemplate = JSON.parse(fs.readFileSync(templatePath, 'utf-8'));

    return { projectsData, serverTemplate };
}

async function cleanServer(guild) {
    // Remove canais criados (mantém os padrão do Discord)
    const defaultChannels = ['general', 'General'];
    for (const channel of guild.channels.cache.values()) {
        if (!defaultChannels.includes(channel.name)) {
            await channel.delete().catch(() => {});
        }
    }

    // Remove roles criados pelo bot (mantém @everyone e roles do sistema)
    for (const role of guild.roles.cache.values()) {
        if (role.name === '@everyone' || role.managed) continue;
        await role.delete().catch(() => {});
    }
}

async function setupServer(guild, interaction, clean = false) {
    const { projectsData, serverTemplate } = loadConfig();
    const { portfolio, projects } = projectsData;

    // Progresso
    const update = async (text) => {
        await interaction.editReply({ content: text }).catch(() => {});
    };

    // Passo 1: Limpeza (se solicitada)
    if (clean) {
        await update('🧹 Limpando servidor...');
        await cleanServer(guild);
    }

    // Passo 2: Renomear servidor
    await update('📝 Configurando servidor...');
    await guild.setName(serverTemplate.serverName).catch(() => {});

    // Passo 3: Criar roles
    await update('🎭 Criando roles...');
    const roleResults = await createRoles(guild, serverTemplate, projects);

    // Passo 4: Atribuir role de Owner ao quem executou /setup
    const ownerRole = guild.roles.cache.find(r => r.name === '👑 Portfolio Owner');
    if (ownerRole && interaction.member) {
        await interaction.member.roles.add(ownerRole).catch(() => {});
    }

    // Passo 5: Criar categorias e canais
    await update('📂 Criando canais...');
    const channelResults = await createCategories(guild, serverTemplate, projects);

    // Passo 6: Ícone do servidor
    const iconPath = path.join(__dirname, '..', '..', 'assets', 'server-icon.png');
    if (fs.existsSync(iconPath)) {
        await update('🖼️ Configurando ícone...');
        await guild.setIcon(iconPath).catch(() => {});
    }

    // Passo 7: Enviar embeds
    await update('✨ Enviando embeds...');
    await sendWelcome(guild, portfolio, projects, channelResults.projectChannels);

    // Passo 8: Resultado final
    const summary =
        `✅ **Setup completo!**\n\n` +
        `🎭 Roles: **${roleResults.created}** criados, ${roleResults.skipped} já existiam\n` +
        `📂 Canais: **${channelResults.created}** criados, ${channelResults.skipped} já existiam\n` +
        `📋 Projetos: **${projects.length}** com cards enviados\n\n` +
        `Use **/portfolio** para ver o portfólio completo!`;

    await update(summary);
}

module.exports = { setupServer, loadConfig };
