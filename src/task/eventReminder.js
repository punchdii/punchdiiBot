module.exports = async (client) => {
    // In-memory set to prevent duplicate reminders per event per day
    if (!client._reminderSentKeys) client._reminderSentKeys = new Set();

    async function resolveReminderChannel(guild) {
        try {
            const envChannelId = process.env.REMINDER_CHANNEL_ID;
            if (envChannelId) {
                const cached = guild.channels.cache.get(envChannelId);
                if (cached && typeof cached.send === 'function') return cached;
                const fetched = await guild.channels.fetch(envChannelId).catch(() => null);
                if (fetched && typeof fetched.send === 'function') return fetched;
            }

            if (guild.systemChannel && typeof guild.systemChannel.send === 'function') {
                return guild.systemChannel;
            }

            const general = guild.channels.cache.find(ch => ch.name === 'general' && typeof ch.send === 'function');
            if (general) return general;

            const anyText = guild.channels.cache.find(ch => typeof ch.send === 'function');
            return anyText || null;
        } catch (_) {
            return null;
        }
    }

    function getTomorrowRangeUTC() {
        const now = new Date();
        const startOfTomorrow = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 1,
            0, 0, 0, 0
        ));
        const startOfDayAfter = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 2,
            0, 0, 0, 0
        ));
        return { startOfTomorrow, endOfTomorrow: startOfDayAfter };
    }

    async function checkAndSendReminders() {
        const { startOfTomorrow, endOfTomorrow } = getTomorrowRangeUTC();
        const dayKey = startOfTomorrow.toISOString().slice(0, 10);

        for (const [, guild] of client.guilds.cache) {
            try {
                const events = await guild.scheduledEvents.fetch();
                const channel = await resolveReminderChannel(guild);
                if (!channel) continue;

                for (const [, event] of events) {
                    const startTs = event.scheduledStartTimestamp || null;
                    if (!startTs) continue;

                    const startDate = new Date(startTs);
                    if (startDate >= startOfTomorrow && startDate < endOfTomorrow) {
                        const dedupeKey = `${event.id}:${dayKey}`;
                        if (client._reminderSentKeys.has(dedupeKey)) continue;

                        const location = event.entityMetadata && event.entityMetadata.location ? ` at ${event.entityMetadata.location}` : '';
                        const when = startDate.toUTCString();
                        const link = event.url ? `\n${event.url}` : '';

                        await channel.send(`Reminder: "${event.name}" is happening tomorrow (${when})${location}.${link}`)
                            .catch(() => {});
                        client._reminderSentKeys.add(dedupeKey);
                    }
                }
            } catch (err) {
                console.error('Reminder check error for guild', guild.id, err);
            }
        }
    }

    // Run immediately and then hourly
    checkAndSendReminders();
    setInterval(checkAndSendReminders, 60 * 60 * 1000);
};


