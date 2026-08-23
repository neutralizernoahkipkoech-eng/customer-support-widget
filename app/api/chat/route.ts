import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { supabase } from '@/lib/supabase';
import { resend } from '@/lib/resend';

export const maxDuration = 30;

export async function POST(req: Request) {
  console.log('[Chat API] GROQ_API_KEY present:', !!process.env.GROQ_API_KEY);
  console.log('[Chat API] GROQ_API_KEY value:', process.env.GROQ_API_KEY ? `${process.env.GROQ_API_KEY.substring(0, 10)}...` : 'NOT SET');
  try {
    // Fetch configuration from Supabase
    const { data: config, error } = await supabase
      .from('config')
      .select('system_prompt, knowledge_base, admin_email')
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

    // Extract the last user message for saving to DB and email
    const lastUserMessage = [...messages].reverse().find((m: any) => m.role === 'user');
    const userMessageText = lastUserMessage
      ? (lastUserMessage.parts?.[0]?.text || lastUserMessage.content || '')
      : '';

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
    model: groq('openai/gpt-oss-20b'),
      messages: formattedMessages,
      system: fullSystemPrompt,
    });

    // Collect the full response text for saving to DB and email
    let fullResponse = '';
    const textStream = result.textStream;
    const reader = textStream.getReader();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            fullResponse += value;
            controller.enqueue(new TextEncoder().encode(value));
          }
          controller.close();

          // After the stream is complete, save conversation and send email
          if (userMessageText && fullResponse) {
            const session_id = crypto.randomUUID();

            // Save to Supabase conversations table
            const { error: dbError } = await supabase
              .from('conversations')
              .insert({
                user_message: userMessageText,
                ai_response: fullResponse,
                session_id: session_id,
                timestamp: new Date().toISOString(),
              });

            if (dbError) {
              console.error('Supabase insert error:', dbError);
            }

            // Send email notification via Resend (if API key is configured)
            if (resend) {
              try {
                // Use admin_email from config, fallback to default
                const adminEmail = config?.admin_email || 'neutralizernoahkipkoech@gmail.com';

                await resend.emails.send({
                  from: 'Chat Widget <onboarding@resend.dev>',
                  to: adminEmail,
                  subject: `New Chat Conversation - ${new Date().toLocaleString()}`,
                  html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                      <h2 style="color: #2563eb;">New Chat Conversation</h2>
                      <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <h3 style="margin: 0 0 8px 0; color: #374151;">User Message</h3>
                        <p style="margin: 0; color: #1f2937;">${userMessageText}</p>
                      </div>
                      <div style="background: #eff6ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <h3 style="margin: 0 0 8px 0; color: #374151;">AI Response</h3>
                        <p style="margin: 0; color: #1f2937;">${fullResponse}</p>
                      </div>
                      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
                      <p style="color: #6b7280; font-size: 12px;">
                        Session ID: ${session_id}<br/>
                        Time: ${new Date().toLocaleString()}
                      </p>
                    </div>
                  `,
                });
              } catch (emailError) {
                console.error('Resend email error:', emailError);
              }
            }
          }
        } catch (streamError) {
          console.error('Stream error:', streamError);
          controller.error(streamError);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get response from AI' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}