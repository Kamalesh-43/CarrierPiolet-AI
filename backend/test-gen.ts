import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

const modelsToTest = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash'
];

async function testGenerate() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const genAI = new GoogleGenerativeAI(apiKey);
  
  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing model: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const res = await model.generateContent('Say hello in JSON: {"msg": "hi"}');
      console.log(`SUCCESS [${modelName}]:`, res.response.text());
      return modelName;
    } catch (err: any) {
      console.log(`FAILED [${modelName}]: ${err.status || err.message}`);
    }
  }
}

testGenerate();
