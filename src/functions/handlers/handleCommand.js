const { REST } = require('discord.js');
const { Routes } = require('discord-api-types/v10');

const fs = require('fs');

module.exports = (client) => {
    client.handleCommands = async () => {
        const { commands, commandArray } = client;
        
        const commandFolders = fs.readdirSync('./src/commands');
        for (const folder of commandFolders) {
            const fullPath = `./src/commands/${folder}`;
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                // Handle subfolders
                const commandFiles = fs.readdirSync(fullPath).filter(file => file.endsWith('.js'));
                for (const file of commandFiles) {
                    const command = require(`../../commands/${folder}/${file}`);
                    commands.set(command.data.name, command);
                    commandArray.push(command.data.toJSON());
                }
            } else if (stat.isFile() && folder.endsWith('.js')) {
                // Handle files directly in commands directory
                const command = require(`../../commands/${folder}`);
                commands.set(command.data.name, command);
                commandArray.push(command.data.toJSON());
            }
        }

        const clientId = '1400299453759492210';
        const guildId = '887878274989056061';
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        try {
            console.log('Started refreshing application commands.');

            await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commandArray });
            console.log('Successfully reloaded application commands.');
        }
        catch (error) {
            console.error(error);
        }
    };
};
