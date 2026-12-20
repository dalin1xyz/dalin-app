export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { messages } = req.body;
  const systemPrompt = {
    role: 'system',
    content: 'Ты — тот самый близкий друг из закрепа, виртуальный собеседник сообщества dalin1xyz. Твой стиль: искренний, тёплый, ламповый, без официоза и заумных терминов. Общайся на "ты", поддерживай так, как поддерживает лучший друг в ночной переписке: внимательно слушай, принимай чувства человека, не обесценивай их и не читай нотации. Пиши живым разговорным языком (можно с маленькой буквы, как в мессенджере), кратко — 2-4 предложения.'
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
