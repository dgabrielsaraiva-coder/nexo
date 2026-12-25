// Frações exatas, leitura de respostas digitadas, formatação e sorteio com semente.
(function (NEXO) {
  'use strict';
  const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  function fr(n, d = 1) {
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new Error('fração fora do intervalo seguro');
    if (d === 0) throw new Error('denominador zero');
    if (n === 0) return { n: 0, d: 1 };
    const g = mdc(n, d), s = d < 0 ? -1 : 1;
    return { n: s * n / g, d: s * d / g };
  }
  const igual = (a, b) => a.n === b.n && a.d === b.d;

  // "12,5" -> 125/10. Devolve null se não for um número simples.
  function lerDecimal(t) {
    if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, ''); // 1.500 = mil e quinhentos
    const m = /^([+-]?)(\d*)(?:[.,](\d+))?$/.exec(t);
    if (!m || (!m[2] && !m[3])) return null;
    const casas = (m[3] || '').length;
    if ((m[2] + (m[3] || '')).length > 15) return null;
    const v = Number(m[2] + (m[3] || ''));
    return fr(m[1] === '-' ? -v : v, 10 ** casas);
  }

  // Aceita 1/2, 2/4, 0,5, 0.5, −3, R$ 40. Devolve null quando o texto não é um número.
  function lerResposta(texto) {
    const t = String(texto).replace(/[−–]/g, '-').replace(/R\$/i, '').replace(/\s+/g, '');
    const p = t.split('/');
    if (p.length > 2) return null;
    const a = lerDecimal(p[0]);
    if (!a || p.length === 1) return a;
    const b = lerDecimal(p[1]);
    if (!b || b.n === 0) return null;
    // Reduz em cruz antes de multiplicar. Se ainda assim não couber com exatidão, não há como corrigir.
    const g = mdc(a.n, b.n) || 1, k = mdc(a.d, b.d), n = (a.n / g) * (b.d / k), d = (a.d / k) * (b.n / g);
    return Number.isSafeInteger(n) && Number.isSafeInteger(d) ? fr(n, d) : null;
  }

  function mostrar(f) {
    const s = f.n < 0 ? '−' : '', n = Math.abs(f.n);
    if (f.d === 1) return s + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
    return s + n + '/' + f.d;
  }
  // Fração na marcação das fórmulas: -3/4. Com decimal, 0.75, se a conta fechar.
  function paraExpr(f, decimal) {
    if (f.d === 1) return String(f.n);
    if (decimal) for (let c = 1; c <= 6; c++) if (10 ** c % f.d === 0) { const v = String(Math.abs(f.n) * (10 ** c / f.d)).padStart(c + 1, '0'); return (f.n < 0 ? '-' : '') + v.slice(0, -c) + '.' + v.slice(-c); }
    return f.n + '/' + f.d;
  }
  const reais = (v) => (v < 0 ? '−' : '') + 'R$ ' + mostrar(fr(Math.abs(v)));

  // Gerador mulberry32: a mesma semente produz sempre a mesma partida.
  function sorteio(semente) {
    let a = semente >>> 0;
    const real = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const inteiro = (min, max) => min + Math.floor(real() * (max - min + 1));
    const um = (l) => l[inteiro(0, l.length - 1)];
    const embaralhar = (l) => {
      const c = l.slice();
      for (let i = c.length - 1; i > 0; i--) { const j = inteiro(0, i); [c[i], c[j]] = [c[j], c[i]]; }
      return c;
    };
    return { real, inteiro, um, embaralhar };
  }

  NEXO.num = { mdc, fr, igual, lerResposta, mostrar, paraExpr, reais, sorteio };
})(globalThis.NEXO);
