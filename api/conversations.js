const { saveConversation, listConversations } = require('../lib/conversations');

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const result = await listConversations();
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json({ conversations: result.conversations });
    return;
  }

  if (req.method === 'POST') {
    const { documents, messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: '저장할 대화 내용이 없습니다.' });
      return;
    }

    const result = await saveConversation({
      documents: Array.isArray(documents) ? documents : [],
      messages,
    });

    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json({ conversation: result.conversation });
    return;
  }

  res.status(405).json({ error: 'GET 또는 POST 요청만 허용됩니다.' });
};
