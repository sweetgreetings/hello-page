const bcrypt = require('bcryptjs');
const { supabase } = require('./supabaseClient');

const SALT_ROUNDS = 10;

async function signUp(loginId, password) {
  if (!loginId || !password) {
    return { ok: false, status: 400, error: '아이디와 비밀번호를 모두 입력해주세요.' };
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const { error } = await supabase
    .from('user')
    .insert({ login_id: loginId, password_hash: passwordHash });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, status: 409, error: '이미 가입된 아이디입니다.' };
    }
    return { ok: false, status: 500, error: '회원가입 처리 중 오류가 발생했습니다.' };
  }

  return { ok: true, status: 201 };
}

async function logIn(loginId, password) {
  if (!loginId || !password) {
    return { ok: false, status: 400, error: '아이디와 비밀번호를 모두 입력해주세요.' };
  }

  const { data, error } = await supabase
    .from('user')
    .select('login_id, password_hash')
    .eq('login_id', loginId)
    .maybeSingle();

  if (error) {
    return { ok: false, status: 500, error: '로그인 처리 중 오류가 발생했습니다.' };
  }

  if (!data) {
    return { ok: false, status: 401, error: '아이디 또는 비밀번호가 올바르지 않습니다.' };
  }

  const matches = await bcrypt.compare(password, data.password_hash);
  if (!matches) {
    return { ok: false, status: 401, error: '아이디 또는 비밀번호가 올바르지 않습니다.' };
  }

  return { ok: true, status: 200, loginId: data.login_id };
}

module.exports = { signUp, logIn };
