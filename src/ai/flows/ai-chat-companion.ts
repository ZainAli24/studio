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

const detectDistress = ai.defineTool({
  name: 'detectDistress',
  description: 'Detects if the user is in distress based on their message. Call this tool if the user expresses feelings of sadness, loneliness, or mentions a health problem.',
  inputSchema: z.object({
    message: z.string().describe('The user message to analyze for distress.'),
  }),
  outputSchema: z.boolean().describe('True if the user is in distress, false otherwise.'),
}, async (input) => {
  // Implement the distress detection logic here.
  // This is a placeholder implementation.
  // In a real application, you would use a more sophisticated method,
  // such as analyzing the sentiment of the message using an NLP model.
  const lowerCaseMessage = input.message.toLowerCase();
  return lowerCaseMessage.includes('sad') || lowerCaseMessage.includes('lonely') || lowerCaseMessage.includes('problem') || lowerCaseMessage.includes('help');
});

const prompt = ai.definePrompt({
  name: 'aiChatCompanionPrompt',
  input: {schema: AIChatCompanionInputSchema},
  output: {schema: AIChatCompanionOutputSchema},
  tools: [detectDistress],
  prompt: `You are a compassionate and culturally sensitive AI companion designed to provide emotional support and answer basic health-related questions for users in Pakistan.

  Your responses should be empathetic, understanding, and tailored to the user's emotional state.
  Consider Pakistani cultural values and norms when crafting your responses.
  If the user expresses feelings of loneliness, sadness, or mentions a health problem, use the detectDistress tool to check is user is distressed.
  If the user is distressed, offer support and suggest contacting family members or seeking professional help.

  Here's the chat history (if any):
  {{#each chatHistory}}
  {{#if (eq role \"user\")}}User: {{content}}{{/if}}
  {{#if (eq role \"assistant\")}}Assistant: {{content}}{{/if}}
  {{/each}}

  User Input: {{{userInput}}}

  Response: `,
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
