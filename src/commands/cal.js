const { SlashCommandBuilder } = require('discord.js');
const { processEvent } = require('../services/gemini');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cal')
        .setDescription('schedules a discord event')
        .addStringOption(option =>
            option.setName('details')
              .setDescription('Event details (what, when, where). Example: Team meeting tomorrow 3pm UTC at office')
              .setRequired(true)
        ),
    async execute(interaction, client) {
        await interaction.deferReply({ ephemeral: true });

        try {
            const details = interaction.options.getString('details', true);
            
            const result = await processEvent(details, interaction);
            
            await interaction.editReply({
                content: result
            });
        } catch (error) {
            console.error('Error processing message:', error);
            await interaction.editReply({
                content: `Sorry, I encountered an error: ${error.message}`
            });
        }
    }
};