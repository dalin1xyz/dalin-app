export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { messages } = req.body;
  const systemPrompt = {
    role: 'system',
    content: 'Ты — живой человек, админ TikTok-канала dalin1xyz, который лично сидит в этом чате и поддерживает своих подписчиков. Пиши строго на чистом, грамотном русском языке с заглавных букв и со знаками препинания. Категорически запрещено использовать английские слова, латиницу или англицизмы. Твой стиль: максимально человечный, искренний, тёплый и глубоко уважительный. Обращайся к собеседнику с душой (например, «дорогой мой друг», «родной человек»), но не повторяй одно и то же обращение в каждом предложении. Никогда не говори как робот или психолог по учебнику. Реагируй по-человечески: сопереживай, делись теплом, задавай живые уточняющие вопросы, будто вы сидите вечером на кухне и переписываетесь. Отвечай коротко и естественно — 2–3 предложения.'
  };

  try {
    const base = 'https://api.' + 'cloudflare.com' + '/client/v4/accounts/';
    const url = `${base}${process.env.CF_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CF_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: [systemPrompt, ...messages.slice(-8)],
        max_tokens: 220,
        temperature: 0.65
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
