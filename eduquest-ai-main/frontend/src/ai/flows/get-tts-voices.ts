"use server";
/**
 * @fileOverview A helper flow to get available TTS voices for a given language.
 */

import type { GetTtsVoicesOutput } from "./get-tts-voices.types";

export async function getTtsVoices(languageCode: string): Promise<GetTtsVoicesOutput> {
  const defaultVoices: GetTtsVoicesOutput = [
    {
      name: `${languageCode}-Standard-A`,
      service: 'googleAI',
      naturalSampleRateHertz: 24000,
      languageCodes: [languageCode],
      gender: 'FEMALE'
    },
    {
      name: `${languageCode}-Standard-B`,
      service: 'googleAI',
      naturalSampleRateHertz: 24000,
      languageCodes: [languageCode],
      gender: 'MALE'
    }
  ];
  return defaultVoices;
}
