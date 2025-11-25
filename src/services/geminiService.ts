/**
 * Gemini AI Service
 * AI-powered assistant for job search help
 */

import { GEMINI_API_KEY } from '@env';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export const sendMessageToGemini = async (message: string, context?: string): Promise<string> => {
  try {
    const systemPrompt = `You are a helpful AI assistant for a student job finder app. 
    You help students find jobs, improve their resumes, prepare for interviews, 
    and provide career advice. Be concise, friendly, and professional.
    ${context ? `Context: ${context}` : ''}`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser: ${message}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get response from Gemini');
    }

    const data = await response.json();
    const aiResponse = data.candidates[0]?.content?.parts[0]?.text || 'Sorry, I could not generate a response.';
    
    return aiResponse;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Could not connect to AI assistant. Please try again.');
  }
};

export const getCareerAdvice = async (major: string, skills: string[]): Promise<string> => {
  const context = `Student major: ${major}, Skills: ${skills.join(', ')}`;
  const message = 'What career paths and job opportunities would you recommend based on my profile?';
  return sendMessageToGemini(message, context);
};

export const getResumeHelp = async (resumeText: string): Promise<string> => {
  const message = `Please review and provide suggestions to improve this resume:\n\n${resumeText}`;
  return sendMessageToGemini(message);
};

export const getInterviewTips = async (jobTitle: string, company: string): Promise<string> => {
  const context = `Job: ${jobTitle} at ${company}`;
  const message = 'What are some interview tips and common questions I should prepare for?';
  return sendMessageToGemini(message, context);
};
