const fs = require('fs');

module.exports = (client) => {
    client.handleEvents = async () => {
        const eventFolders = fs.readdirSync('./src/events');
        for (const folder of eventFolders) {
            const fullPath = `./src/events/${folder}`;
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                // Handle subfolders (like 'client')
                const eventFiles = fs.readdirSync(fullPath).filter(file => file.endsWith('.js'));
                for (const file of eventFiles) {
                    const event = require(`../../events/${folder}/${file}`);
                    if (event.once) client.once(event.name, (...args) => event.execute(...args, client));
                    else client.on(event.name, (...args) => event.execute(...args, client));
                }
            } else if (stat.isFile() && folder.endsWith('.js')) {
                // Handle files directly in events directory
                const event = require(`../../events/${folder}`);
                if (event.once) client.once(event.name, (...args) => event.execute(...args, client));
                else client.on(event.name, (...args) => event.execute(...args, client));
            }
        }
    }
};
