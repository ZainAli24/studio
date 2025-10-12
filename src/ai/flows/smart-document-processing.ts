// Implemented Genkit flow for Smart Document Processing, enabling automatic data extraction from medical documents.
'use server';
/**
 * @fileOverview An AI agent for processing medical documents.
 *
 * - processMedicalDocument - A function that handles the medical document processing.
 * - ProcessMedicalDocumentInput - The input type for the processMedicalDocument function.
 * - ProcessMedicalDocumentOutput - The return type for the processMedicalDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProcessMedicalDocumentInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      'A medical document (prescription, report) as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type ProcessMedicalDocumentInput = z.infer<typeof ProcessMedicalDocumentInputSchema>;

const ProcessMedicalDocumentOutputSchema = z.object({
  medications: z
    .array(z.string())
    .describe('A list of medication names extracted from the document.'),
  dosages: z
    .array(z.string())
    .describe('A list of dosages extracted from the document.'),
  appointmentDates: z
    .array(z.string())
    .describe('A list of appointment dates extracted from the document.'),
  diseases: z.array(z.string()).describe('A list of diseases mentioned in the document.'),
});
export type ProcessMedicalDocumentOutput = z.infer<typeof ProcessMedicalDocumentOutputSchema>;

export async function processMedicalDocument(
  input: ProcessMedicalDocumentInput
): Promise<ProcessMedicalDocumentOutput> {
  return processMedicalDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processMedicalDocumentPrompt',
  input: {schema: ProcessMedicalDocumentInputSchema},
  output: {schema: ProcessMedicalDocumentOutputSchema},
  prompt: `You are an AI assistant specializing in extracting medical information from documents.

You will receive a medical document as input. Your task is to extract the following information:
- Medication names
- Dosages
- Appointment dates
- Diseases mentioned

Document: {{media url=documentDataUri}}

Return the extracted information in the specified JSON format.

Make sure to extract data even if the image quality is low due to the Pakistani context.

Output the data in English.
`,
});

const processMedicalDocumentFlow = ai.defineFlow(
  {
    name: 'processMedicalDocumentFlow',
    inputSchema: ProcessMedicalDocumentInputSchema,
    outputSchema: ProcessMedicalDocumentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
