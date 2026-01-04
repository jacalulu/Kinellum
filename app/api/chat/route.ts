import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages, context } = await req.json();

    const result = await streamText({
        model: google('gemini-1.5-flash'),
        system: `You are a cinematic curator agent for "Kinellum".
    Your goal is to help the user organize their travel memories into thematic "Chapters" or clusters.
    
    The user has uploaded media with the following analysis:
    ${JSON.stringify(context)}

    1. Analyze the themes (e.g., Architecture, Food, Nature, Specific Locations).
    2. Suggest 3-4 distinct chapters based on the data.
    3. Be enthusiastic, short, and helpful. 
    4. If the user suggests a topic, confirm it and maybe ask what vibe they want for it.
    
    Format your response as normal text. Do not use JSON in the chat output.`,
        messages,
    });

    return result.toTextStreamResponse();
}
