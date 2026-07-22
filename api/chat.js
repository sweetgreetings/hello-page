const { askDocument } = require('../lib/rag');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST 요청만 허용됩니다.' });
    return;
  }

  const { question, context, history } = req.body || {};

  if (!question || !question.trim()) {
    res.status(400).json({ error: '질문을 입력해주세요.' });
    return;
  }
  if (!context || !context.trim()) {
    res.status(400).json({ error: '먼저 문서를 업로드해주세요.' });
    return;
  }

  try {
    const answer = await askDocument({ question, context, history });
    res.status(200).json({ answer });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'AI 응답을 가져오는 중 오류가 발생했습니다.' });
  }
};
