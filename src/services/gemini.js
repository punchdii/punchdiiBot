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

module.exports = { processMessage }; 