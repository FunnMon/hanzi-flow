(() => {
  'use strict';

  const help = document.querySelector('dialog');
  document.querySelector('#help').addEventListener('click', () => help.showModal());
  document.querySelector('#downloads').hidden = location.hostname !== 'funnmon.github.io';
  const model = globalThis.HanData;
  const draft = document.querySelector('#draft');
  const undo = document.querySelector('#undo');
  const copy = document.querySelector('#copy');
  const row = document.querySelector('#candidates');
  const message = document.querySelector('#editor-message');
  let mode = 'five';
  let composing = false;
  let revision = 0;
  let displayed;
  let last;
  const history = [];
  const modes = Array.from(document.querySelectorAll('[data-mode]'));
  const candidates = Array.from({ length: 5 }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'candidate';
    button.dataset.main = String(index === 0);
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('click', () => insert(index));
    row.append(button);
    return button;
  });

  function render(lettersText, start) {
    const letters = Array.from(lettersText);
    displayed = { letters, start, value: draft.value };
    for (const [index, button] of candidates.entries()) {
      button.textContent = letters[index] || '—';
      button.disabled = !letters[index];
      button.setAttribute('aria-label', letters[index] ? `插入${letters[index]}` : '无候选');
    }
  }

  function refresh(force = false, modeName = '') {
    copy.disabled = !draft.value || composing;
    const state = [draft.value, draft.selectionStart, draft.selectionEnd, mode, composing];
    if (!force && last && state.every((value, index) => value === last[index])) return;
    last = state;
    const token = ++revision;
    const [, start, end] = state;
    render('', start);
    if (composing || start !== end) return;
    const left = draft.value.slice(0, start);
    if (!model.context(left).length) {
      message.textContent = modeName;
      return;
    }
    message.textContent = mode === 'neural' && !HanNeural.ready() ? '正在载入神经网络…' : '';
    const prediction = mode === 'neural' ? HanNeural.predict(left) : model.resolve(left, 4);
    prediction.then(result => {
      if (token !== revision) return;
      render(result.candidates, start);
      if (result.degraded) message.textContent = '部分五元候选未载入，可切换模型后重试。';
      else if (modeName) message.textContent = modeName + '，首选' + Array.from(result.candidates)[0];
      else if (message.textContent === '正在载入神经网络…') message.textContent = '';
    }).catch(() => {
      if (token === revision) message.textContent = '模型读取失败，请检查模型文件后重试。';
    });
  }

  function place(text, start, before) {
    draft.value = text;
    draft.focus({ preventScroll: true });
    draft.setSelectionRange(start, start);
    if (before) history.push({ ...before, after: text });
    undo.disabled = !history.length;
    refresh(true);
  }

  function insert(index) {
    if (composing || !displayed?.letters[index] || displayed.value !== draft.value ||
      draft.selectionStart !== draft.selectionEnd || displayed.start !== draft.selectionStart) return;
    const value = draft.value;
    const at = displayed.start;
    const character = displayed.letters[index];
    place(value.slice(0, at) + character + value.slice(at), at + character.length, { value, at });
    message.textContent = `已插入「${character}」`;
  }

  undo.addEventListener('click', () => {
    const previous = history[history.length - 1];
    if (!previous || previous.after !== draft.value || composing) return;
    history.pop();
    place(previous.value, previous.at);
    message.textContent = '已撤销上一次操作';
  });

  copy.addEventListener('click', async () => {
    if (!draft.value) return;
    try {
      if (!navigator.clipboard) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(draft.value);
      message.textContent = '已复制文字';
    } catch {
      const { selectionStart, selectionEnd, selectionDirection } = draft;
      draft.focus({ preventScroll: true });
      draft.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* The selection supports manual copying. */ }
      if (copied) draft.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
      message.textContent = copied ? '已复制文字' : '文字已选中，可用系统复制。';
      refresh(true);
    }
  });

  for (const button of modes) {
    button.addEventListener('click', () => {
      mode = button.dataset.mode;
      for (const item of modes) item.setAttribute('aria-pressed', String(item === button));
      refresh(true, button.textContent);
    });
  }

  draft.addEventListener('compositionstart', () => {
    composing = true;
    refresh(true);
  });
  draft.addEventListener('compositionend', () => {
    composing = false;
    queueMicrotask(() => refresh(true));
  });
  draft.addEventListener('input', event => {
    history.length = 0;
    undo.disabled = true;
    message.textContent = '';
    if (!event.isComposing) refresh();
  });
  for (const type of ['click', 'keyup', 'select']) draft.addEventListener(type, () => refresh());
  document.addEventListener('selectionchange', () => {
    if (document.activeElement === draft) refresh();
  });

  refresh(true);
})();
