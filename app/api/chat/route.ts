import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, systemPrompt, faqKnowledge } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: 'Missing Groq API Key' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // TRANSLATE FRONTEND MESSAGES TO STANDARD AI SDK FORMAT
    const formattedMessages = messages.map((msg: any) => {
      if (msg.parts && Array.isArray(msg.parts)) {
        const textPart = msg.parts.find((p: any) => p.type === 'text');
        return { role: msg.role, content: textPart ? textPart.text : '' };
      }
      return { role: msg.role, content: msg.content || '' };
    });

    // Build system prompt from admin-saved configuration
    const defaultSystemPrompt = "You are a helpful, friendly, and professional customer support assistant. Answer questions concisely and politely.";
    const systemPromptText = systemPrompt || defaultSystemPrompt;
    const knowledgeBase = faqKnowledge || "";

    const fullSystemPrompt = knowledgeBase
      ? `${systemPromptText}\n\nKNOWLEDGE BASE:\n${knowledgeBase}`
      : systemPromptText;

    const result = streamText({
      model: groq('llama-3.1-8b-instant'),
      messages: formattedMessages,
      system: fullSystemPrompt,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get response from AI' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}