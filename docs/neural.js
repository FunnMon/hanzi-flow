(() => {
  'use strict';
  const source = new URL('model/neural.js', document.currentScript.src);
  let model;
  let loading;

  function decode(encoded, count) {
    const raw = atob(encoded);
    if (raw.length !== count * 2) throw new Error('神经网络权重尺寸错误');
    const floats = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const word = raw.charCodeAt(i * 2) | raw.charCodeAt(i * 2 + 1) << 8;
      const exponent = (word >> 10) & 31;
      if (exponent === 31) throw new Error('神经网络权重无效');
      const mantissa = word & 1023;
      const magnitude = exponent ? (1024 + mantissa) * 2 ** (exponent - 25) : mantissa * 2 ** -24;
      floats[i] = word & 32768 ? -magnitude : magnitude;
    }
    return floats;
  }

  function install(data) {
    const {embedding: e, hidden: h, weights: w} = data;
    const chars = Array.from(data.vocab);
    const size = chars.length + 2;
    model = {
      e, h, chars, window: data.window, calibration: data.calibration,
      lastContext: [], states: [new Float32Array(h)],
      ids: new Map(chars.map((c, i) => [c, i + 2])),
      embed: decode(w['embedding.weight'], size * e),
      input: decode(w['gru.weight_ih_l0'], 3 * h * e),
      recurrent: decode(w['gru.weight_hh_l0'], 3 * h * h),
      bi: decode(w['gru.bias_ih_l0'], 3 * h),
      bh: decode(w['gru.bias_hh_l0'], 3 * h),
      head: decode(w['head.weight'], size * h),
      bias: decode(w['head.bias'], size)
    };
  }

  function load() {
    if (model) return Promise.resolve();
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = source.href;
        script.onload = script.onerror = () => {
          script.remove();
          if (model) resolve();
          else reject(new Error('神经网络权重载入失败'));
        };
        document.head.append(script);
      }).finally(() => { loading = undefined; });
    }
    return loading;
  }

  function affine(weights, vector, offset, bias, out) {
    let wi = 0;
    const width = weights.length / out.length;
    for (let row = 0; row < out.length; row++) {
      let sum = bias[row];
      for (let k = 0; k < width; k++) sum += weights[wi++] * vector[offset + k];
      out[row] = sum;
    }
  }

  async function predict(left) {
    await load();
    const m = model;
    const chars = HanData.context(left, m.window);
    if (!chars.length) return { candidates: '' };
    let shared = 0;
    while (shared < chars.length && chars[shared] === m.lastContext[shared]) shared++;
    m.states.length = shared + 1;
    const hidden = m.states[shared].slice();
    const input = new Float32Array(m.h * 3);
    const recurrent = new Float32Array(m.h * 3);
    for (const c of chars.slice(shared)) {
      affine(m.input, m.embed, (m.ids.get(c) ?? 1) * m.e, m.bi, input);
      affine(m.recurrent, hidden, 0, m.bh, recurrent);
      for (let k = 0; k < hidden.length; k++) {
        const z = k + m.h;
        const n = z + m.h;
        const reset = 1 / (1 + Math.exp(-input[k] - recurrent[k]));
        const update = 1 / (1 + Math.exp(-input[z] - recurrent[z]));
        const candidate = Math.tanh(input[n] + reset * recurrent[n]);
        hidden[k] = (1 - update) * candidate + update * hidden[k];
      }
      m.states.push(hidden.slice());
    }
    m.lastContext = chars;
    const logits = new Float32Array(m.bias.length);
    affine(m.head, hidden, 0, m.bias, logits);
    const best = [];
    for (let i = 2; i < logits.length; i++) {
      if (best.length === 5 && logits[i] <= logits[best[4]]) continue;
      let j = best.length;
      while (j && logits[i] > logits[best[j - 1]]) j--;
      best.splice(j, 0, i);
      if (best.length > 5) best.pop();
    }
    const neural = best.map(i => m.chars[i - 2]);
    if (!m.calibration) return { candidates: neural.join('') };
    const prior = await HanData.resolve(left);
    // An incomplete shard lookup has a different reliability from a genuine backoff.
    if (prior.degraded) return { candidates: neural.join('') };
    const ratio = m.calibration.ratios[prior.used];
    if (!ratio) return { candidates: neural.join('') };
    const peak = logits[best[0]];
    let total = 0;
    for (let i = 2; i < logits.length; i++) total += Math.exp(logits[i] - peak);
    const ranks = new Map(Array.from(prior.candidates, (c, i) => [c, m.calibration.rankPrior[i]]));
    const pool = Array.from(new Set([...neural, ...ranks.keys()]), c => {
      const id = m.ids.get(c);
      const probability = id === undefined ? 0 : Math.exp(logits[id] - peak) / total;
      return { c, score: probability + ratio * (ranks.get(c) || 0),
        order: id ?? (m.bias.length + c.codePointAt(0)) };
    });
    pool.sort((a, b) => b.score - a.score || a.order - b.order);
    return { candidates: pool.slice(0, 5).map(item => item.c).join('') };
  }

  globalThis.HanNeural = { install, ready: () => Boolean(model), predict };
})();
