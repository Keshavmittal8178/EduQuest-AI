/**
 * @fileOverview Type definitions for the ask-eduquest flow.
 */
import { z } from 'genkit';

export const AskEduQuestInputSchema = z.object({
  question: z.string().describe('The question or concept to explain.'),
  gradeLevel: z.number().optional().describe('The target grade level for the explanation.'),
  language: z.string().describe('The ISO 639-1 code for the language of the explanation.'),
});
export type AskEduQuestInput = z.infer<typeof AskEduQuestInputSchema>;

export const AskEduQuestOutputSchema = z.object({
  answer: z.string().describe('The simplified, kid-friendly explanation.'),
});
export type AskEduQuestOutput = z.infer<typeof AskEduQuestOutputSchema>;
