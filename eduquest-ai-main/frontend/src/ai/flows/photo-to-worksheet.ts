
'use server';

const LOCAL_AI_URL = 'http://127.0.0.1:8000/generate';

export interface PhotoToWorksheetInput {
  photoDataUri: string;
  language?: string;
}

export async function photoToWorksheet(input: PhotoToWorksheetInput): Promise<{ worksheet: string }> {
  const GEMINI_API_KEY = process.env.GOOGLE_GENAI_API_KEY;
  const targetLang = input.language || 'English';
  
  console.log("📡 [Vision] Starting High-Speed AI Analysis...");

  if (GEMINI_API_KEY) {
    try {
      const base64Data = input.photoDataUri.split(',')[1];
      const mimeType = input.photoDataUri.split(',')[0].split(':')[1].split(';')[0];

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: `TASK: Act as an expert teacher. Analyze this textbook page and create a comprehensive interactive worksheet in ${targetLang}. 
                       Include a creative Title, a brief Summary of the content, and 5-8 diverse questions (MCQs, True/False, and Short Answers).
                       Make it engaging for students. Return ONLY the worksheet text in a clean format.` },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data
                }
              }
            ]
          }]
        }),
        cache: 'no-store'
      });

      const data = await response.json();
      
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log("✅ [Vision] Analysis Complete!");
        return {
          worksheet: data.candidates[0].content.parts[0].text
        };
      }
    } catch (error: any) {
      console.error("❌ [Vision] Error:", error.message);
    }
  }

  // Fallback to local AI server
  try {
    const res = await fetch(LOCAL_AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: `Act as an expert teacher. Create a comprehensive educational worksheet in ${targetLang} with a Title, Summary, and 5 practice questions.`,
        max_tokens: 1024
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.response) return { worksheet: data.response };
    }
  } catch (e) {
    console.error("Local AI fallback failed for vision", e);
  }

  return {
    worksheet: `### 📝 Interactive Practice Worksheet (${targetLang})\n\n**Topic:** Textbook Image Analysis\n\n**Questions:**\n1. What is the primary concept illustrated in the textbook image?\n2. Identify two key terms or vocabulary words shown.\n3. True or False: The concepts on this page apply directly to practical problem solving.\n4. Write a short 2-sentence summary of the main takeaway.`
  };
}

