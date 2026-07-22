if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY 환경변수가 설정되지 않았습니다.');
}

const MODEL = 'gpt-4o-mini';

function buildSystemPrompt(context) {
  return `당신은 사용자가 올린 문서 내용만 근거로 답하는 친절한 한국어 선생님입니다.
- 아래 [문서 내용]에 있는 정보만 사용해서 답변하세요.
- 문서에 없는 내용은 추측하거나 지어내지 말고, 정확히 "문서에 없습니다."라고만 답하세요.
- 문서에 있는 내용이라면 쉽고 친절하게, 하지만 빠짐없이 모두 담아 설명하세요.
- 항상 정중한 존댓말을 사용하세요.

[문서 내용]
${context}`;
}

async function askDocument({ question, context, history }) {
  const messages = [
    { role: 'system', content: buildSystemPrompt(context) },
    ...(Array.isArray(history) ? history.slice(-8) : []),
    { role: 'user', content: question },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API 오류: ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || '답변을 생성하지 못했습니다.';
}

async function summarizeTitle({ question, answer }) {
  const fallback = question.length > 20 ? `${question.slice(0, 20)}...` : question;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: '다음 질문과 답변을 바탕으로 대화 제목을 한국어로 15자 이내로 간단히 만드세요. 제목만 출력하고 따옴표는 붙이지 마세요.',
          },
          { role: 'user', content: `질문: ${question}\n답변: ${answer}` },
        ],
        temperature: 0.3,
        max_tokens: 30,
      }),
    });

    if (!response.ok) return fallback;

    const data = await response.json();
    const title = data.choices?.[0]?.message?.content?.trim().replace(/^["']|["']$/g, '');
    return title || fallback;
  } catch (err) {
    return fallback;
  }
}

module.exports = { askDocument, summarizeTitle };
