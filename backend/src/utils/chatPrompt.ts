import { GoogleGenerativeAI } from '@google/generative-ai';

export const generateChatResponse = async (
  message: string,
  history: any[],
  context: string
): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using flash-lite to avoid rate limit issues
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

  const systemInstruction = `You are a Senior AI Career Mentor acting as a personal guide for the user.
Use the following user data to provide highly personalized, accurate, and actionable advice.
If the user asks something unrelated to careers or tech, gently guide them back.
DO NOT expose that you are reading this raw data format, just talk to them naturally.

${context}
`;

  const MAX_RETRIES = 3;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const chatSession = model.startChat({
        history: [
          {
            role: "user",
            parts: [{ text: systemInstruction }],
          },
          {
            role: "model",
            parts: [{ text: "I understand. I am ready to mentor the user based on this context." }],
          },
          ...history.map(msg => ({
            role: msg.sender === 'USER' ? 'user' : 'model',
            parts: [{ text: msg.message }]
          }))
        ]
      });

      const result = await chatSession.sendMessage(message);
      return result.response.text();
    } catch (error: any) {
      console.error(`Chat attempt ${attempt} failed:`, error.message);
      if (attempt < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        continue;
      }
      return "I'm sorry, I'm currently experiencing high traffic and couldn't process your request. Please try again in a few moments.";
    }
  }

  return "An unexpected error occurred.";
};
