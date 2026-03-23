const { ChannelType } = require('discord.js');
const { STATUS_CONFIG } = require('../utils/embedBuilder');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function createCategories(guild, serverTemplate, projects) {
    const results = { created: 0, skipped: 0, projectChannels: [] };

    for (const categoryDef of serverTemplate.categories) {
        // Verifica se a categoria já existe
        let category = guild.channels.cache.find(
            c => c.name === categoryDef.name && c.type === ChannelType.GuildCategory
        );

        if (!category) {
            category = await guild.channels.create({
                name: categoryDef.name,
                type: ChannelType.GuildCategory,
            });
            results.created++;
            await sleep(500);
        }

        // Resolve canais (AUTO_FROM_PROJECTS ou lista fixa)
        const channels = categoryDef.channels === '__AUTO_FROM_PROJECTS__'
            ? projects.map(p => {
                const status = STATUS_CONFIG[p.status] || STATUS_CONFIG.active;
                return {
                    name: p.id,
                    type: 'text',
                    topic: `${p.emoji} ${p.description} | Status: ${status.label}`,
                    isProject: true,
                    projectId: p.id,
                };
            })
            : categoryDef.channels;

        for (const chDef of channels) {
            const existing = guild.channels.cache.find(
                c => c.name === chDef.name && c.parentId === category.id
            );

            if (existing) {
                results.skipped++;
                if (chDef.isProject) {
                    results.projectChannels.push({ channelId: existing.id, projectId: chDef.projectId });
                }
                continue;
            }

            const channelType = chDef.type === 'voice'
                ? ChannelType.GuildVoice
                : ChannelType.GuildText;

            const newChannel = await guild.channels.create({
                name: chDef.name,
                type: channelType,
                parent: category.id,
                topic: chDef.topic || undefined,
            });

            results.created++;
            if (chDef.isProject) {
                results.projectChannels.push({ channelId: newChannel.id, projectId: chDef.projectId });
            }
            await sleep(500);
        }
    }

    return results;
}

module.exports = createCategories;
