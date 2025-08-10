module.exports = {
    name: 'messageCreate',
    async execute(msg) {
        if (msg.author.bot) return;

        if (msg.content.startsWith('ping')) {
            msg.reply('Pong!');
        }
    }
};
