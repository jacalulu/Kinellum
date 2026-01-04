'use server';

import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function analyzeImage(imageUrl: string) {
    try {
        const { text } = await generateText({
            model: google('gemini-1.5-flash'),
            messages: [
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: 'Analyze this image. Return a JSON object with: 1. "location" (guess city/country), 2. "description" (short summary), 3. "tags" (array of keywords like "architecture", "food", "nature"). Return ONLY the JSON.' },
                        { type: 'image', image: imageUrl },
                    ],
                },
            ],
        });

        // Clean up markdown code blocks if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.warn("Gemini Analysis Failed (likely no API key):", error);
        // Fallback for demo
        return {
            location: "Unknown Location",
            description: "A beautiful memory from the trip.",
            tags: ["travel", "memory"]
        };
    }
}
