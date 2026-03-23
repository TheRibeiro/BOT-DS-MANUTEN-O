const { STATUS_CONFIG } = require('../utils/embedBuilder');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function createRoles(guild, serverTemplate, projects) {
    const results = { created: 0, skipped: 0 };

    // Roles do template (Owner, Visitor, Announcements)
    for (const roleDef of serverTemplate.roles) {
        const exists = guild.roles.cache.find(r => r.name === roleDef.name);
        if (exists) {
            results.skipped++;
            continue;
        }

        await guild.roles.create({
            name: roleDef.name,
            color: roleDef.color,
            hoist: roleDef.hoist,
            reason: 'Portfolio Bot setup',
        });
        results.created++;
        await sleep(500);
    }

    // Um role por projeto
    for (const project of projects) {
        const roleName = `${project.emoji} ${project.name}`;
        const exists = guild.roles.cache.find(r => r.name === roleName);
        if (exists) {
            results.skipped++;
            continue;
        }

        await guild.roles.create({
            name: roleName,
            color: project.color,
            hoist: false,
            reason: `Portfolio Bot - projeto: ${project.name}`,
        });
        results.created++;
        await sleep(500);
    }

    return results;
}

module.exports = createRoles;
