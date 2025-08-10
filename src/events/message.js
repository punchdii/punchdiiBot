const { processMessage } = require('../services/gemini');

module.exports = {
    name: 'messageCreate',
    async execute(msg) {
        if (msg.author.bot) return;

        // Process message with Gemini
        try {
            const responses = await processMessage(msg.content);
            
            // Send each part as a separate message
            for (const response of responses) {
                await msg.reply(response);
            }
        } catch (error) {
            console.error('Error processing message:', error);
            await msg.reply('Sorry, I encountered an error processing your message.');
        }
    }
}; 