const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Split long messages for Discord's 2000 character limit
function splitMessage(text, maxLength = 1900) {
    if (text.length <= maxLength) return [text];
    
    const messages = [];
    let currentMessage = '';
    
    // Split by sentences to avoid breaking words
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    for (const sentence of sentences) {
        if ((currentMessage + sentence).length > maxLength) {
            if (currentMessage) {
                messages.push(currentMessage.trim());
                currentMessage = sentence;
            } else {
                // If a single sentence is too long, split by words
                const words = sentence.split(' ');
                for (const word of words) {
                    if ((currentMessage + word + ' ').length > maxLength) {
                        if (currentMessage) {
                            messages.push(currentMessage.trim());
                            currentMessage = word + ' ';
                        } else {
                            // If a single word is too long, truncate it
                            messages.push(word.substring(0, maxLength - 3) + '...');
                        }
                    } else {
                        currentMessage += word + ' ';
                    }
                }
            }
        } else {
            currentMessage += sentence + ' ';
        }
    }
    
    if (currentMessage.trim()) {
        messages.push(currentMessage.trim());
    }
    
    return messages;
}

async function processMessage(message) {
    try {
        // Get the generative model
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        // Generate content
        const result = await model.generateContent(message);
        const response = await result.response;
        
        return splitMessage(response.text());
    } catch (error) {
        console.error('Error calling Gemini API:', error);
        return ['Sorry, I encountered an error processing your message.'];
    }
}

    //pass in user event description, so /cal event detials
    async function processEvent(details, interaction) {
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `You are a Discord bot assistant. Given a natural language description of an event, extract the event details and return ONLY a valid JSON object formatted for Discord.js's 'guild.scheduledEvents.create()' method. 

The JSON object must have these fields:
{
  "name": "string",
  "scheduledStartTime": "ISO 8601 date string in UTC, e.g. 2025-08-15T15:00:00Z",
  "scheduledEndTime": "ISO 8601 date string in UTC",
  "privacyLevel": 2,
  "entityType": 3,
  "description": "string",
  "entityMetadata": {
    "location": "string"
  }
}

Rules:
- Parse natural language date/time and duration to set start and end times
- If no end time or duration is given, assume event lasts 1 hour
- Always use entityType 3 (External) for now
- Always use privacyLevel 2 (GUILD_ONLY)
- Return ONLY the JSON object (no extra explanation or text)
- Use ISO 8601 date strings with Z suffix for UTC time

Here is the event details: ${details}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text().trim();

        // Extract JSON from response (remove any markdown formatting)
        let jsonText = responseText;
        if (responseText.includes('```json')) {
            jsonText = responseText.split('```json')[1].split('```')[0].trim();
        } else if (responseText.includes('```')) {
            jsonText = responseText.split('```')[1].split('```')[0].trim();
        }

        const eventData = JSON.parse(jsonText);

        // Convert ISO date strings into Date objects
        eventData.scheduledStartTime = new Date(eventData.scheduledStartTime);
        eventData.scheduledEndTime = new Date(eventData.scheduledEndTime);

        // Now create the Discord event
        const createdEvent = await interaction.guild.scheduledEvents.create(eventData);
        
        // Return success message
        return `Event created successfully: ${createdEvent.name}`;
    } catch (error) {
        console.error('Error processing event:', error);
        throw new Error(`Failed to create event: ${error.message}`);
    }
}

module.exports = { processMessage, processEvent }; 