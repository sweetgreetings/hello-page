const { logIn } = require('../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST 요청만 허용됩니다.' });
    return;
  }

  const { loginId, password } = req.body || {};
  const result = await logIn(loginId, password);

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.status(result.status).json({ message: '로그인 성공', loginId: result.loginId });
};
