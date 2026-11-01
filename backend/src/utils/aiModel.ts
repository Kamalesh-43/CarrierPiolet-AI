import { GoogleGenerativeAI } from '@google/generative-ai';

const OFFICIAL_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-lite-latest'
];

const withTimeout = <T>(promise: Promise<T>, timeoutMs = 30000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API request timed out after 30 seconds')), timeoutMs)
    )
  ]);
};

export const getGeminiModelWithFallback = (modelPreference?: string) => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is missing from environment variables. Using safe fallback responder.');
    return {
      generateContent: async () => ({
        response: {
          text: () => JSON.stringify({
            message: 'AI Service is currently running in offline fallback mode. Please configure GEMINI_API_KEY in backend environment.'
          })
        }
      }),
      startChat: () => ({
        sendMessage: async () => ({
          response: {
            text: () => 'AI Service is running in fallback mode. Please check backend GEMINI_API_KEY configuration.'
          }
        })
      })
    };
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const modelsToTry = modelPreference
    ? [modelPreference, ...OFFICIAL_FALLBACK_MODELS.filter(m => m !== modelPreference)]
    : (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...OFFICIAL_FALLBACK_MODELS] : OFFICIAL_FALLBACK_MODELS);

  return {
    generateContent: async (prompt: string | any) => {
      let lastError: any = null;
      for (const modelName of modelsToTry) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await withTimeout(model.generateContent(prompt), 30000);
          return result;
        } catch (err: any) {
          console.warn(`Gemini model ${modelName} failed (${err.status || err.message}), trying fallback model...`);
          lastError = err;
        }
      }
      console.error('All Gemini model fallbacks failed:', lastError);
      throw lastError || new Error('All Gemini model fallbacks failed');
    },
    startChat: (options?: any) => {
      let activeModelIndex = 0;
      let model = genAI.getGenerativeModel({ model: modelsToTry[0] });
      let chat = model.startChat(options);

      return {
        sendMessage: async (message: string | any) => {
          let lastError: any = null;
          for (let i = activeModelIndex; i < modelsToTry.length; i++) {
            try {
              if (i !== activeModelIndex) {
                model = genAI.getGenerativeModel({ model: modelsToTry[i] });
                chat = model.startChat(options);
                activeModelIndex = i;
              }
              const result = await withTimeout(chat.sendMessage(message), 30000);
              return result;
            } catch (err: any) {
              console.warn(`Gemini chat model ${modelsToTry[i]} failed (${err.status || err.message}), trying fallback...`);
              lastError = err;
            }
          }
          console.error('All Gemini chat model fallbacks failed:', lastError);
          throw lastError || new Error('All Gemini chat model fallbacks failed');
        }
      };
    }
  };
};
