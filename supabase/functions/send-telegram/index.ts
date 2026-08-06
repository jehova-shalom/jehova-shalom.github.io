import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { name, email, phone, subject, message } = await req.json()

    // Get Telegram Secrets from Supabase Environment Variables
    const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')
    const TELEGRAM_CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID')

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      throw new Error('Missing Telegram environment variables in Supabase')
    }

    // Format Telegram message
    const text = `<b>📩 New Contact Form Submission</b>\n\n` +
      `<b>👤 Name:</b> ${name || 'N/A'}\n` +
      `<b>📧 Email:</b> ${email || 'N/A'}\n` +
      `<b>📞 Phone:</b> ${phone || 'N/A'}\n` +
      `<b>📌 Subject:</b> ${subject || 'N/A'}\n` +
      `<b>📝 Message:</b> ${message || 'N/A'}`

    // Send request to Telegram from Supabase servers
    const telegramRes = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: text,
          parse_mode: 'HTML',
        }),
      }
    )

    const telegramData = await telegramRes.json()

    if (!telegramRes.ok) {
      return new Response(JSON.stringify({ success: false, error: telegramData }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})