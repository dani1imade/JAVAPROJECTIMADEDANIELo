import 'dotenv/config'; 
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai'; 

const app = express();
app.use(cors());
app.use(express.json());

// Initialize the client securely using the API key from your .env file
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY,
  timeout: 120000 // Extended timeout up to 120 seconds to process large arrays safely
});

// ROUTE 1: AI Search Assistant
app.post('/api/search', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query is required' });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: query,
      config: {
        systemInstruction: 'Provide a concise summary answering the user query.'
      }
    });
    res.json({ answer: response.text });
  } catch (error) {
    console.error("❌ DETAILED GEMINI API ERROR:", error);
    res.status(500).json({ error: 'Search failed.' });
  }
});

// ROUTE 2: AI Quiz Generator with Custom Length (Moved above app.listen)
app.post('/api/generate-quiz', async (req, res) => {
  const { notes, count } = req.body;
  if (!notes) return res.status(400).json({ error: 'Please provide notes.' });
  
  const totalQuestions = count ? parseInt(count, 10) : 10;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Based on the following study notes, generate exactly a ${totalQuestions}-question multiple choice quiz. 
                 Return ONLY a raw JSON array matching this exact format, with no markdown formatting and no code block wrappers (like \`\`\`json):
                 [
                   {
                     "question": "Question text?",
                     "options": ["A", "B", "C", "D"],
                     "correct": 0
                   }
                 ]
                 Notes: ${notes}`,
    });

    let cleanJsonText = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    res.json(JSON.parse(cleanJsonText));
  } catch (error) {
    console.error("❌ QUIZ GENERATION ERROR:", error);
    res.status(500).json({ error: 'Failed to generate quiz data.' });
  }
});

// ALWAYS START RUNNING THE ENGINE AT THE VERY BOTTOM
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));