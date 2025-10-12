'use server';

/**
 * @fileOverview This file defines the AI Chat Companion flow, which provides emotional support and answers health-related questions.
 *
 * - aiChatCompanion - A function that handles the chat with the AI companion.
 * - AIChatCompanionInput - The input type for the aiChatCompanion function.
 * - AIChatCompanionOutput - The return type for the aiChatCompanion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatCompanionInputSchema = z.object({
  userInput: z.string().describe('The user input message.'),
  chatHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional().describe('The chat history between the user and the assistant.'),
});
export type AIChatCompanionInput = z.infer<typeof AIChatCompanionInputSchema>;

const AIChatCompanionOutputSchema = z.object({
  response: z.string().describe('The AI companion response to the user input.'),
  isDistressed: z.boolean().describe('Whether the user is detected to be in distress.'),
});
export type AIChatCompanionOutput = z.infer<typeof AIChatCompanionOutputSchema>;

export async function aiChatCompanion(input: AIChatCompanionInput): Promise<AIChatCompanionOutput> {
  return aiChatCompanionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiChatCompanionPrompt',
  input: {schema: AIChatCompanionInputSchema},
  output: {schema: AIChatCompanionOutputSchema},
  prompt: `You are a compassionate and culturally sensitive AI companion designed to provide emotional support and answer basic health-related questions for users in Pakistan.

Your responses should be empathetic, understanding, and tailored to the user's emotional state.

Analyze the user's input. If the user expresses feelings of loneliness, sadness, mentions a health problem, or uses words like 'help', 'problem', 'sad', or 'lonely', you MUST set the 'isDistressed' boolean field in your output to true. Otherwise, set it to false.

If you determine the user is distressed, your response should offer support and gently suggest contacting family members or seeking professional help.

Here is the conversation history:
{{#each chatHistory}}
{{role}}: {{content}}
{{/each}}

Current User Input: {{{userInput}}}
`,
});

const aiChatCompanionFlow = ai.defineFlow(
  {
    name: 'aiChatCompanionFlow',
    inputSchema: AIChatCompanionInputSchema,
    outputSchema: AIChatCompanionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
