import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { supabase } from '@/lib/supabase';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    // Fetch configuration from Supabase
    const { data: config, error } = await supabase
      .from('config')
      .select('system_prompt, knowledge_base')
      .eq('id', 1)
      .single();

    if (error) {
      console.error('Supabase config fetch error:', error);
    }

    const defaultSystemPrompt = "You are a helpful, friendly, and professional customer support assistant. Answer questions concisely and politely.";
    const systemPromptText = config?.system_prompt || defaultSystemPrompt;
    const knowledgeBase = config?.knowledge_base || "";

    if (!process.env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: 'Missing Groq API Key' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { messages } = await req.json();

    // TRANSLATE FRONTEND MESSAGES TO STANDARD AI SDK FORMAT
    const formattedMessages = messages.map((msg: any) => {
      if (msg.parts && Array.isArray(msg.parts)) {
        const textPart = msg.parts.find((p: any) => p.type === 'text');
        return { role: msg.role, content: textPart ? textPart.text : '' };
      }
      return { role: msg.role, content: msg.content || '' };
    });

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