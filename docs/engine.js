(() => {
  'use strict';

  const shards = new Map();
  const pending = new Map();
  const root = new URL('./model/', document.currentScript.src);
  let core;

  function isHan(character) {
    const code = character.codePointAt(0);
    return code === 0x3007 || (code >= 0x3400 && code <= 0x4dbf) ||
      (code >= 0x4e00 && code <= 0x9fff) || (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0x20000 && code <= 0x2a6df) || (code >= 0x2a700 && code <= 0x2ee5f) ||
      (code >= 0x2f800 && code <= 0x2fa1f) || (code >= 0x30000 && code <= 0x323af);
  }

  function context(left, limit = 4) {
    const tail = Array.from(left.slice(-2 * limit));
    const result = [];
    for (let index = tail.length - 1; index >= 0 && result.length < limit; index--) {
      if (!isHan(tail[index])) break;
      result.unshift(tail[index]);
    }
    return result;
  }

  function bucket(key) {
    let id = 0;
    for (const character of key) id = (id * 31 + character.codePointAt(0)) % core.buckets;
    return id;
  }

  function load(id) {
    if (shards.has(id)) return Promise.resolve();
    if (pending.has(id)) return pending.get(id);
    const task = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(`part-${id}.js`, root).href;
      function finish() {
        script.remove();
        pending.delete(id);
        if (shards.has(id)) resolve();
        else reject(new Error('候选分片未载入。'));
      }
      script.onload = finish;
      script.onerror = finish;
      document.head.append(script);
    });
    pending.set(id, task);
    return task;
  }

  function lookup(left, maximum = 4) {
    const chars = context(left);
    if (!chars.length || !core) return { candidates: '', used: 0, chars };
    for (let length = Math.min(maximum, chars.length); length >= 2; length--) {
      const key = chars.slice(-length).join('');
      const found = shards.get(bucket(key))?.[key];
      if (found) return { candidates: found, used: length, chars };
    }
    const previous = core.bigrams[chars[chars.length - 1]];
    return { candidates: previous || core.fallback, used: previous ? 1 : 0, chars };
  }

  async function resolve(left, maximum = 4) {
    const chars = context(left);
    const ids = new Set();
    for (let size = 2; core && size <= Math.min(maximum, chars.length); size++) {
      ids.add(bucket(chars.slice(-size).join('')));
    }
    const results = await Promise.allSettled(Array.from(ids, load));
    return { ...lookup(left, maximum), degraded: results.some(result => result.status === 'rejected') };
  }

  globalThis.HanData = {
    setCore(data) { core = data; },
    add(id, rows) { shards.set(id, rows); },
    ready() { return Boolean(core); },
    context,
    lookup,
    resolve,
  };
})();
