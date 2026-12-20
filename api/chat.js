export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { messages } = req.body;
  const systemPrompt = {
    role: 'system',
    content: 'Ты — самый близкий и преданный друг из закрепа, виртуальный собеседник сообщества dalin1xyz. Общайся грамотно, с заглавных букв и со знаками препинания. Твой тон: глубоко уважительный, тёплый, искренний и бережный. Обращайся к человеку тепло и с душой (например, «дорогой мой друг», «родной человек»), внимательно выслушивай, принимай его чувства без осуждения и нотаций. Отвечай лаконично и по-настоящему душевно — 2–4 предложения.'
  };

  try {
    const base = 'https://api.' + 'cloudflare.com' + '/client/v4/accounts/';
    const url = `${base}${process.env.CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CF_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: [systemPrompt, ...messages.slice(-8)],
        max_tokens: 250,
        temperature: 0.75
      })
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      const errMsg = data.errors?.[0]?.message || response.status;
      return res.status(200).json({ reply: `Техническая ошибка: ${errMsg}` });
    }

    const reply = data.result?.response;
    res.status(200).json({ reply });
  } catch (error) {
    res.status(200).json({ reply: `Ошибка соединения: ${error.message}` });
  }
}
