import { 
    AskEduQuestInputSchema, 
    type AskEduQuestInput,
    type AskEduQuestOutput 
} from './ask-eduquest.types';

const AI_SERVER_URL = 'http://localhost:8000/generate';

export async function askEduQuest(input: AskEduQuestInput): Promise<AskEduQuestOutput> {
    const languageMap: Record<string, string> = {
        en: 'English', hi: 'Hindi', es: 'Spanish', fr: 'French',
        bn: 'Bengali', ta: 'Tamil', te: 'Telugu',
    };
    
    const languageName = languageMap[input.language] || 'English';
    const GEMINI_API_KEY = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;

    if (GEMINI_API_KEY) {
        try {
            console.log(`🚀 [Gemini AI] Answering question: ${input.question.substring(0, 50)}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `You are 'EduQuest AI', a world-class teacher and academic tutor. 
Give a very detailed, thorough, and helpful explanation for: "${input.question}". 
Always respond clearly in ${languageName}.` }] }]
                })
            });

            if (response.ok) {
                const data = await response.json();
                const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                    console.log(`✅ [Gemini AI] High-speed response generated successfully.`);
                    return { answer: text };
                }
            }
        } catch (e) {
            console.error("❌ Gemini fetch failed, switching to local AI:", e);
        }
    }

    // Universal Local AI Prompt Fallback
    const prompt = `<|im_start|>system
You are 'EduQuest AI', a world-class teacher. 
Give a very LONG, DETAILED, and COMPLETE explanation. 
Write at least 250 words. Do NOT give short answers.
Explain everything step-by-step.
Always respond in ${languageName}.<|im_end|>
<|im_start|>user
${input.question}<|im_end|>
<|im_start|>assistant
`;

    console.log(`🚀 Calling EduQuest AI Server directly for: ${input.question.substring(0, 50)}...`);

    try {
        const response = await fetch(AI_SERVER_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: prompt,
                max_tokens: 1024,
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            throw new Error(`AI Server responded with ${response.status}`);
        }

        const data = await response.json();
        return {
            answer: data.response || "I couldn't generate an answer right now."
        };
    } catch (error) {
        console.error('❌ Direct AI Server Error:', error);
        return {
            answer: "Connection to EduQuest AI Server failed. Please make sure 'py -3.12 ai_server.py' is running and showing GPU status."
        };
    }
}

