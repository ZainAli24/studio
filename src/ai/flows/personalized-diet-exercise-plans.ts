'use server';

/**
 * @fileOverview Generates personalized diet and exercise plans based on user's weekly health data, tailored to Pakistani cuisine.
 *
 * - generatePersonalizedDietExercisePlans - A function that handles the plan generation process.
 * - PersonalizedDietExercisePlansInput - The input type for the generatePersonalizedDietExercisePlans function.
 * - PersonalizedDietExercisePlansOutput - The return type for the generatePersonalizedDietExercisePlans function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedDietExercisePlansInputSchema = z.object({
  weeklyHealthData: z
    .string()
    .describe('The user’s weekly health data, including dietary habits, exercise frequency, and any relevant health metrics.'),
});
export type PersonalizedDietExercisePlansInput = z.infer<
  typeof PersonalizedDietExercisePlansInputSchema
>;

const PersonalizedDietExercisePlansOutputSchema = z.object({
  dietPlan: z
    .string()
    .describe(
      'A personalized diet plan tailored to Pakistani cuisine and the user’s health needs.'
    ),
  exercisePlan: z
    .string()
    .describe(
      'A personalized exercise plan tailored to the user’s fitness level and health goals.'
    ),
});
export type PersonalizedDietExercisePlansOutput = z.infer<
  typeof PersonalizedDietExercisePlansOutputSchema
>;

export async function generatePersonalizedDietExercisePlans(
  input: PersonalizedDietExercisePlansInput
): Promise<PersonalizedDietExercisePlansOutput> {
  return personalizedDietExercisePlansFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedDietExercisePlansPrompt',
  input: {schema: PersonalizedDietExercisePlansInputSchema},
  output: {schema: PersonalizedDietExercisePlansOutputSchema},
  prompt: `You are a health and fitness expert specializing in creating personalized diet and exercise plans for people in Pakistan.

  Based on the user's weekly health data, create a diet plan that incorporates Pakistani cuisine and meets their nutritional needs. The diet should include specific meal suggestions (breakfast, lunch, dinner) and portion sizes.

  Also, create an exercise plan that is tailored to their fitness level and health goals. The exercise plan should include specific exercises, sets, reps, and frequency.

  Weekly Health Data: {{{weeklyHealthData}}}

  Ensure that the diet and exercise plans are safe, effective, and culturally appropriate for the user.
  `,
});

const personalizedDietExercisePlansFlow = ai.defineFlow(
  {
    name: 'personalizedDietExercisePlansFlow',
    inputSchema: PersonalizedDietExercisePlansInputSchema,
    outputSchema: PersonalizedDietExercisePlansOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
