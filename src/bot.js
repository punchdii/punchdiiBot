require("dotenv").config();
require('./webServer');
const {token} = process.env;
const {Client, Collection, GatewayIntentBits} = require('discord.js');
const fs = require('fs');



const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildScheduledEvents
    ]
});
client.commands = new Collection();
client.commandArray = [];

global.client = client;

const functionFolders = fs.readdirSync('./src/functions');
for (const folder of functionFolders) {
    const functionFiles = fs.readdirSync(`./src/functions/${folder}`).filter(file => file.endsWith(".js"));

    for (const file of functionFiles) require(`./functions/${folder}/${file}`)(client);

}


client.handleEvents().catch(console.error);
client.handleCommands().catch(console.error);
client.login(token).catch(console.error);