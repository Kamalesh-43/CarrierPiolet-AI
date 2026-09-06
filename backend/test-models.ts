import * as dotenv from 'dotenv';
dotenv.config();

async function check() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await res.json();
  const validModels = (data.models || [])
    .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m: any) => m.name.replace('models/', ''));
  
  console.log('Supported generateContent models:\n', validModels.join('\n'));
}

check();
