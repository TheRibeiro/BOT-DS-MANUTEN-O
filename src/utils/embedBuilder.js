const { EmbedBuilder } = require('discord.js');
const colors = require('./colors');

const STATUS_CONFIG = {
    active:      { emoji: '🟢', label: 'Ativo' },
    development: { emoji: '🟡', label: 'Em Desenvolvimento' },
    paused:      { emoji: '🟠', label: 'Pausado' },
    archived:    { emoji: '⚪', label: 'Arquivado' },
};

function buildWelcomeEmbed(portfolio, projects) {
    const projectList = projects
        .map(p => `> ${p.emoji} **#${p.id}** — ${p.description.slice(0, 60)}`)
        .join('\n');

    const embed = new EmbedBuilder()
        .setColor(colors.PRIMARY)
        .setTitle('🖥️  Portfólio de ' + portfolio.owner)
        .setDescription(
            `${portfolio.tagline}\n\n` +
            `Aqui você encontra meus projetos de bots, automações e ferramentas.\n` +
            `Explore os canais abaixo e use os comandos para saber mais!\n\n` +
            `**📂 Projetos**\n${projectList}`
        )
        .setFooter({ text: 'Use /portfolio para ver todos os projetos' })
        .setTimestamp();

    const links = [];
    if (portfolio.github) links.push(`[GitHub](${portfolio.github})`);
    if (portfolio.linkedin) links.push(`[LinkedIn](${portfolio.linkedin})`);

    if (links.length > 0) {
        embed.addFields({ name: '🔗 Links', value: links.join('  •  '), inline: true });
    }

    return embed;
}

function buildProjectCardEmbed(project) {
    const status = STATUS_CONFIG[project.status] || STATUS_CONFIG.active;
    const techStack = project.techStack.map(t => `\`${t}\``).join('  ');
    const features = project.features.map(f => `• ${f}`).join('\n');
    const hexColor = parseInt(project.color.replace('#', ''), 16);

    const embed = new EmbedBuilder()
        .setColor(hexColor)
        .setTitle(`${project.emoji}  ${project.name}`)
        .setDescription(project.description)
        .addFields(
            { name: `${status.emoji} Status`, value: status.label, inline: true },
            { name: '📅 Criado em', value: project.createdAt, inline: true },
            { name: '🛠️ Tech Stack', value: techStack },
            { name: '⭐ Features', value: features },
        )
        .setFooter({ text: 'Leonardo Ribeiro de Almeida • Portfolio' })
        .setTimestamp();

    if (project.repository) {
        embed.addFields({ name: '🔗 Repositório', value: `[Abrir no GitHub](${project.repository})` });
    }

    return embed;
}

function buildPortfolioOverviewEmbed(portfolio, projects) {
    const grouped = {};
    for (const p of projects) {
        const s = p.status || 'active';
        if (!grouped[s]) grouped[s] = [];
        grouped[s].push(p);
    }

    const statusOrder = ['active', 'development', 'paused', 'archived'];
    let description = '';

    for (const status of statusOrder) {
        const list = grouped[status];
        if (!list || list.length === 0) continue;
        const cfg = STATUS_CONFIG[status];
        description += `\n**${cfg.emoji} ${cfg.label} (${list.length})**\n`;
        for (const p of list) {
            description += `${p.emoji} **${p.name}** — ${p.description.slice(0, 50)}...\n`;
        }
    }

    const total = projects.length;
    const active = (grouped.active || []).length;

    return new EmbedBuilder()
        .setColor(colors.PRIMARY)
        .setTitle('🖥️  Portfólio de Projetos')
        .setDescription(description)
        .addFields({
            name: '━━━━━━━━━━━━━━━━━━━━',
            value: `**Total:** ${total} projetos | **${active}** ativos`,
        })
        .setFooter({ text: 'Use /project <nome> para detalhes' })
        .setTimestamp();
}

function buildSuccessEmbed(title, description) {
    return new EmbedBuilder()
        .setColor(colors.SUCCESS)
        .setTitle(`✅ ${title}`)
        .setDescription(description)
        .setTimestamp();
}

function buildErrorEmbed(title, description) {
    return new EmbedBuilder()
        .setColor(colors.DANGER)
        .setTitle(`❌ ${title}`)
        .setDescription(description)
        .setTimestamp();
}

module.exports = {
    buildWelcomeEmbed,
    buildProjectCardEmbed,
    buildPortfolioOverviewEmbed,
    buildSuccessEmbed,
    buildErrorEmbed,
    STATUS_CONFIG,
};
