const { supabase } = require('./supabaseClient');
const { summarizeTitle } = require('./rag');

async function saveConversation({ documents, messages }) {
  const firstUserMsg = messages.find((m) => m.role === 'user');
  const firstAssistantMsg = messages.find((m) => m.role === 'assistant');

  const title = firstUserMsg
    ? await summarizeTitle({
        question: firstUserMsg.content,
        answer: firstAssistantMsg ? firstAssistantMsg.content : '',
      })
    : '새 대화';

  const { data, error } = await supabase
    .from('conversation')
    .insert({ title, documents, messages })
    .select('id, title, created_at')
    .single();

  if (error) {
    return { ok: false, status: 500, error: '대화 저장 중 오류가 발생했습니다.' };
  }

  return { ok: true, status: 201, conversation: data };
}

async function listConversations() {
  const { data, error } = await supabase
    .from('conversation')
    .select('id, title, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return { ok: false, status: 500, error: '대화 목록을 가져오는 중 오류가 발생했습니다.' };
  }

  return { ok: true, status: 200, conversations: data };
}

async function getConversation(id) {
  const { data, error } = await supabase
    .from('conversation')
    .select('id, title, documents, messages, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    return { ok: false, status: 500, error: '대화를 불러오는 중 오류가 발생했습니다.' };
  }
  if (!data) {
    return { ok: false, status: 404, error: '대화를 찾을 수 없습니다.' };
  }

  return { ok: true, status: 200, conversation: data };
}

async function deleteConversation(id) {
  const { error } = await supabase.from('conversation').delete().eq('id', id);

  if (error) {
    return { ok: false, status: 500, error: '대화 삭제 중 오류가 발생했습니다.' };
  }

  return { ok: true, status: 200 };
}

module.exports = { saveConversation, listConversations, getConversation, deleteConversation };
