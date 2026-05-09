const chat = document.getElementById('chat');
const form = document.getElementById('composer');
const input = document.getElementById('input');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');

const SESSION_KEY = 'sejong-session-id';
let sessionId = localStorage.getItem(SESSION_KEY);
if (!sessionId) {
  sessionId = crypto.randomUUID();
  localStorage.setItem(SESSION_KEY, sessionId);
}

let welcomeShown = false;

function appendBubble(role, text, extraClass = '') {
  const div = document.createElement('div');
  div.className = `bubble ${role}${extraClass ? ' ' + extraClass : ''}`;

  if (role === 'assistant' && extraClass.includes('loading')) {
    // 로딩 표시: 텍스트 + 점 애니메이션
    div.textContent = text;
    const dots = document.createElement('span');
    dots.className = 'dots';
    div.appendChild(dots);
  } else {
    div.textContent = text;
  }

  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function appendWelcomeBubble(text) {
  const cls = welcomeShown ? '' : 'welcome';
  welcomeShown = true;
  return appendBubble('assistant', text, cls);
}

function autoresize() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 180) + 'px';
}
input.addEventListener('input', autoresize);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});

async function loadHistory() {
  try {
    const res = await fetch(`/api/history/${sessionId}`);
    const data = await res.json();
    if (Array.isArray(data.messages) && data.messages.length > 0) {
      welcomeShown = true; // 기존 대화가 있으면 환영 일러스트 생략
      for (const m of data.messages) appendBubble(m.role, m.content);
    } else {
      appendWelcomeBubble(
        '과인이 그대를 기다리고 있었소. 묻고자 하는 바를 편히 적어 보시오.'
      );
    }
  } catch (err) {
    appendBubble('assistant', '대화 기록을 불러오지 못하였소.', 'error');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  appendBubble('user', message);
  input.value = '';
  autoresize();
  sendBtn.disabled = true;

  const loading = appendBubble('assistant', '잠시 생각 중이오', 'loading');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '응답 실패');
    loading.classList.remove('loading');
    loading.textContent = data.reply || '(빈 응답)';
  } catch (err) {
    loading.classList.remove('loading');
    loading.classList.add('error');
    loading.textContent = `오류: ${err.message}`;
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
});

clearBtn.addEventListener('click', async () => {
  if (!confirm('이 대화를 모두 지우시겠습니까?')) return;
  await fetch(`/api/history/${sessionId}/clear`, { method: 'POST' });
  chat.innerHTML = '';
  welcomeShown = false;
  appendWelcomeBubble('대화를 새로이 시작하오. 무엇이든 물어 보시오.');
});

loadHistory();
