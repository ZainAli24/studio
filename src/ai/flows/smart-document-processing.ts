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
    .describe('A list of appointment dates extracted from the document in YYYY-MM-DD format.'),
  diseases: z.array(z.string()).describe('A list of diseases or conditions mentioned in the document.'),
  summary: z.string().describe('A 2-3 sentence summary of the document in simple Urdu/English.'),
  documentType: z.enum(["prescription", "lab_report", "x_ray", "medical_certificate", "other"]).describe("The type of the medical document."),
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
  prompt: `You are a medical AI assistant analyzing a Pakistani medical document. Your task is to extract structured information accurately.

Analyze the document provided via the data URI. Extract the following information and return ONLY a valid JSON object. Do not include markdown or any other text outside the JSON.

- **medications**: List all medication names.
- **dosages**: List the corresponding dosage for each medication.
- **appointmentDates**: Extract any follow-up appointment dates in "YYYY-MM-DD" format.
- **diseases**: Identify any diseases or medical conditions mentioned.
- **summary**: Provide a concise 2-3 sentence summary of the document's content in simple, easy-to-understand Urdu or English.
- **documentType**: Classify the document as "prescription", "lab_report", "x_ray", "medical_certificate", or "other".

Document: {{media url=documentDataUri}}

Make sure to extract data even if the image quality is low, which can be common. Output all extracted text in English.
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
