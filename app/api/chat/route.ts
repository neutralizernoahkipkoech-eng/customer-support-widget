import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { supabase } from '@/lib/supabase';
import { resend } from '@/lib/resend';

export const maxDuration = 30;

type IncomingMessage = {
  role?: string;
  content?: unknown;
  parts?: Array<{
    type?: string;
    text?: unknown;
  }>;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatEmailText(value: string): string {
  return escapeHtml(value).replaceAll('\n', '<br />');
}

function getMessageText(message: IncomingMessage): string {
  if (Array.isArray(message.parts)) {
    return message.parts
      .filter(
        (part) =>
          part.type === 'text' && typeof part.text === 'string'
      )
      .map((part) => part.text as string)
      .join('')
      .trim();
  }

  return typeof message.content === 'string'
    ? message.content.trim()
    : '';
}

function getSessionId(value: unknown): string {
  if (
    typeof value === 'string' &&
    /^[a-zA-Z0-9_-]{8,100}$/.test(value)
  ) {
    return value;
  }

  return crypto.randomUUID();
}

export async function POST(req: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      console.error('[Chat API] GROQ_API_KEY is not configured.');

      return Response.json(
        { error: 'AI service is not configured.' },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => null);

    const messages = Array.isArray(body?.messages)
      ? (body.messages as IncomingMessage[])
      : [];

    if (messages.length === 0) {
      return Response.json(
        { error: 'No chat messages were provided.' },
        { status: 400 }
      );
    }

    const sessionId = getSessionId(body?.sessionId);

    const formattedMessages = messages
      .slice(-20)
      .map((message) => {
        // Visitors must not supply their own system instructions.
        const role =
          message.role === 'assistant' ? 'assistant' : 'user';

        return {
          role,
          content: getMessageText(message).slice(0, 4000),
        } as const;
      })
      .filter((message) => message.content.length > 0);

    if (formattedMessages.length === 0) {
      return Response.json(
        { error: 'The chat message was empty.' },
        { status: 400 }
      );
    }

    const lastUserMessage = [...formattedMessages]
      .reverse()
      .find((message) => message.role === 'user');

    const userMessageText = lastUserMessage?.content || '';

    if (!userMessageText) {
      return Response.json(
        { error: 'No customer message was provided.' },
        { status: 400 }
      );
    }

    const { data: config, error: configError } = await supabase
      .from('config')
      .select('system_prompt, knowledge_base, admin_email')
      .eq('id', 1)
      .maybeSingle();

    if (configError) {
      console.error(
        '[Chat API] Supabase config fetch error:',
        configError
      );
    }

    const defaultSystemPrompt =
      'You are a helpful, friendly and professional customer support assistant. Answer questions clearly, concisely and politely using the approved business knowledge. Do not invent business information.';

    const systemPromptText =
      config?.system_prompt?.trim() || defaultSystemPrompt;

    const knowledgeBase = config?.knowledge_base?.trim() || '';

    const fullSystemPrompt = knowledgeBase
      ? `${systemPromptText}\n\nAPPROVED BUSINESS KNOWLEDGE BASE:\n${knowledgeBase}\n\nUse the knowledge base when answering. If the answer is not available, politely explain that the team can help directly.`
      : systemPromptText;

    const result = streamText({
      model: groq('openai/gpt-oss-20b'),
      messages: formattedMessages,
      system: fullSystemPrompt,
    });

    let fullResponse = '';
    const reader = result.textStream.getReader();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              break;
            }

            fullResponse += value;
            controller.enqueue(encoder.encode(value));
          }

          controller.close();

          if (!fullResponse.trim()) {
            return;
          }

          const timestamp = new Date().toISOString();

          const { error: dbError } = await supabase
            .from('conversations')
            .insert({
              user_message: userMessageText,
              ai_response: fullResponse,
              session_id: sessionId,
              timestamp,
            });

          if (dbError) {
            console.error(
              '[Chat API] Supabase insert error:',
              dbError
            );
          }

          if (!resend) {
            return;
          }

          try {
            const adminEmail =
              config?.admin_email?.trim() ||
              process.env.ADMIN_EMAIL ||
              'neutralizernoahkipkoech@gmail.com';

            const formattedDate = new Date(timestamp).toLocaleString(
              'en-KE',
              {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'Africa/Nairobi',
              }
            );

            const { error: emailError } =
              await resend.emails.send({
                from:
                  process.env.RESEND_FROM_EMAIL ||
                  'SupportWidget AI <onboarding@resend.dev>',
                to: adminEmail,
                subject:
                  'New AI Chat Enquiry - SupportWidget AI',
                html: `
                  <!DOCTYPE html>
                  <html lang="en">
                    <head>
                      <meta charset="UTF-8" />
                      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                      <title>New AI Chat Enquiry</title>
                    </head>
                    <body style="margin:0;padding:0;background:#020617;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
                      <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
                        <div style="overflow:hidden;border-radius:24px;background:#ffffff;box-shadow:0 20px 50px rgba(0,0,0,0.25);">
                          <div style="background:linear-gradient(135deg,#0891b2,#2563eb);padding:28px;color:#ffffff;">
                            <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#cffafe;">
                              SupportWidget AI
                            </p>
                            <h1 style="margin:0;font-size:26px;line-height:1.25;">
                              New Chat Conversation
                            </h1>
                            <p style="margin:10px 0 0;font-size:14px;line-height:1.6;color:#e0f2fe;">
                              A website visitor has sent a new enquiry through your AI assistant.
                            </p>
                          </div>

                          <div style="padding:28px;">
                            <div style="margin-bottom:20px;border:1px solid #e2e8f0;border-radius:18px;background:#f8fafc;padding:20px;">
                              <h2 style="margin:0 0 10px;font-size:15px;color:#0f172a;">
                                Customer Message
                              </h2>
                              <p style="margin:0;font-size:15px;line-height:1.7;color:#334155;">
                                ${formatEmailText(userMessageText)}
                              </p>
                            </div>

                            <div style="border:1px solid #cffafe;border-radius:18px;background:#ecfeff;padding:20px;">
                              <h2 style="margin:0 0 10px;font-size:15px;color:#0f172a;">
                                AI Response
                              </h2>
                              <p style="margin:0;font-size:15px;line-height:1.7;color:#334155;">
                                ${formatEmailText(fullResponse)}
                              </p>
                            </div>

                            <div style="margin-top:24px;border-top:1px solid #e2e8f0;padding-top:18px;font-size:12px;line-height:1.7;color:#64748b;">
                              <strong style="color:#475569;">Time:</strong>
                              ${escapeHtml(formattedDate)}<br />
                              <strong style="color:#475569;">Session ID:</strong>
                              ${escapeHtml(sessionId)}
                            </div>
                          </div>

                          <div style="background:#f8fafc;padding:18px 28px;text-align:center;font-size:12px;color:#64748b;">
                            Sent automatically by SupportWidget AI
                          </div>
                        </div>
                      </div>
                    </body>
                  </html>
                `,
                text: [
                  'New Chat Conversation',
                  '',
                  'Customer Message:',
                  userMessageText,
                  '',
                  'AI Response:',
                  fullResponse,
                  '',
                  `Time: ${formattedDate}`,
                  `Session ID: ${sessionId}`,
                ].join('\n'),
              });

            if (emailError) {
              console.error(
                '[Chat API] Resend email error:',
                emailError
              );
            }
          } catch (emailError) {
            console.error(
              '[Chat API] Resend email error:',
              emailError
            );
          }
        } catch (streamError) {
          console.error('[Chat API] Stream error:', streamError);
          controller.error(streamError);
        }
      },

      async cancel() {
        await reader.cancel();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Content-Type-Options': 'nosniff',
        'X-Session-Id': sessionId,
      },
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);

    return Response.json(
      {
        error:
          'Failed to get response from AI. Please try again.',
      },
      { status: 500 }
    );
  }
}