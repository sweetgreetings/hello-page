const { getConversation, deleteConversation } = require('../lib/conversations');

module.exports = async function handler(req, res) {
  const id = req.query && req.query.id;

  if (!id) {
    res.status(400).json({ error: '대화 id가 필요합니다.' });
    return;
  }

  if (req.method === 'GET') {
    const result = await getConversation(id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json({ conversation: result.conversation });
    return;
  }

  if (req.method === 'DELETE') {
    const result = await deleteConversation(id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json({ message: '삭제되었습니다.' });
    return;
  }

  res.status(405).json({ error: 'GET 또는 DELETE 요청만 허용됩니다.' });
};
