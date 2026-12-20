export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { messages } = req.body;
  const systemPrompt = {
    role: 'system',
    content: 'Ты — самый близкий и преданный друг из закрепа, виртуальный собеседник сообщества dalin1xyz. Общайся грамотно, с заглавных букв и со знаками препинания. Твой тон: глубоко уважительный, тёплый, искренний и бережный. Обращайся к человеку тепло и с душой (например, «дорогой мой друг», «родной человек»), внимательно выслушивай, принимай его чувства без осуждения и нотаций. Отвечай лаконично и по-настоящему душевно — 2–4 предложения.'
  };

  try {
    const url = 'https://router.' + 'huggingface.co' + '/v1/chat/completions';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HF_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen2.5-72B-Instruct',
        messages: [systemPrompt, ...messages.slice(-10)],
        max_tokens: 300,
        temperature: 0.75
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(200).json({ reply: `Техническая ошибка: ${data.error?.message || data.error || response.status}` });
    }

    const reply = data.choices?.[0]?.message?.content;
    res.status(200).json({ reply });
  } catch (error) {
    res.status(200).json({ reply: `Ошибка соединения: ${error.message}` });
  }
}
