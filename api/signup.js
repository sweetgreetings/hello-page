const { signUp } = require('../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST 요청만 허용됩니다.' });
    return;
  }

  const { loginId, password } = req.body || {};
  const result = await signUp(loginId, password);

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.status(result.status).json({ message: '회원가입이 완료되었습니다.' });
};
