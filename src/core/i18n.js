/* =========================================================================
   Lazy-Loaded Internationalization (i18n) Runtime
   =========================================================================
   Chinese (zh) is native and requires 0 KB of extra downloads or wish-map
   expansion. Non-Chinese language packs live in src/i18n/<lang>.js and are
   dynamically loaded & expanded ONLY when selected or detected.
   ========================================================================= */

const LANGS = [
  ['en', 'English'], ['zh', '简体中文'], ['zh-Hant', '繁體中文'], ['ja', '日本語'],
  ['ko', '한국어'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'],
  ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['ar', 'العربية'],
  ['hi', 'हिन्दी'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'],
  ['th', 'ไทย'],
];

const I18N = {}; // lang -> { ready, words, pats, post }
const _localePromises = new Map();
const _localeCallbacks = new Map();

// Called by each lazy-loaded file in src/i18n/<lang>.js
window.__registerLocale = function registerLocale(code, initFn) {
  if (!I18N[code]?.ready) {
    initFn();
  }
  const done = _localeCallbacks.get(code);
  if (done) {
    _localeCallbacks.delete(code);
    done(true);
  }
};

function loadLocaleScript(code) {
  if (code === 'zh' || I18N[code]?.ready) return Promise.resolve(true);
  if (_localePromises.has(code)) return _localePromises.get(code);

  const promise = new Promise(resolve => {
    _localeCallbacks.set(code, resolve);
    const script = document.createElement('script');
    script.src = `src/i18n/${code}.js`;
    script.async = true;
    script.onerror = () => {
      _localeCallbacks.delete(code);
      _localePromises.delete(code);
      resolve(false);
    };
    document.head.appendChild(script);
  });

  _localePromises.set(code, promise);
  return promise;
}

function ensureLocale(code) {
  if (code === 'zh') return Promise.resolve(true);
  const deps = [code];
  // Non-Chinese locales fall back to English for untranslated phrases; Japanese also uses toHant for CJK names.
  if (code !== 'en' && code !== 'zh-Hant') deps.push('en');
  if (code === 'ja') deps.push('zh-Hant');
  return Promise.all(deps.map(loadLocaleScript)).then(results => results[0]);
}

function toHant(s) {
  return typeof window.__toHant === 'function' ? window.__toHant(s) : s;
}

// Wishes are built from templates: fill a language's templates with the same picks as the Chinese.
function i18nWishes(lang, M) {
  const W = I18N[lang].words;
  for (const [pattern, opts] of WISH_CALLS) {
    const ep = M[pattern];
    if (!ep || pattern === '{}') continue;
    const zo = opts.map(o => o.split('/'));
    const eo = opts.map(o => M[o]?.split('/'));
    if (eo.some(x => !x)) continue;
    const indexed = /\{\d\}/.test(ep);
    const walk = (k, zt, picks) => {
      if (k === zo.length) {
        let n = 0;
        W[zt] = indexed
          ? ep.replace(/\{(\d)\}/g, (_, d) => eo[d][picks[d]])
          : ep.replace(/\{\}/g, () => eo[n][picks[n++]]);
        return;
      }
      zo[k].forEach((z, i) => walk(k + 1, zt.replace('{}', z), [...picks, i]));
    };
    walk(0, pattern, []);
  }
}

const I18N_PATS = [
  ['lv', /^([\d,]+) 级$/], ['lvSplash', /^([\d,]+)级$/], ['pts', /^([\d,]+) 分$/], ['cards', /^([\d,]+)张$/], ['times', /^([\d,]+) ?次$/], ['countX', /^×([\d,]+)$/],
  ['birthplace', /^出生于(.+)$/],
  ['bornDBC', /^公元前([\d,]+)年([\d,]+)月([\d,]+)日出生$/], ['bornD', /^公元([\d,]+)年([\d,]+)月([\d,]+)日出生$/], ['yearAD', /^公元([\d,]+)年$/], ['yearsM', /^年([\d,]+)个月$/], ['quote', /^「(.+)」$/], ['rankOf', /^第 ([\d,]+) 名 \/ ([\d,]+) 人$/], ['rankN', /^第 ([\d,]+) 名$/], ['peopleN', /^([\d,]+) 人$/], ['beyond', /^超越了 ([\d.]+)% 的人类。$/], ['tooEarly', /^(.+)要到 (-?\d+) 年前后才出现。$/],
  ['bornBC', /^公元前([\d,]+)年出生$/], ['bornMBC', /^公元前([\d,]+)年([\d,]+)月出生$/], ['bornM', /^公元([\d,]+)年([\d,]+)月出生$/], ['topOf', /^全人类排名前([\d,]+)分之一$/], ['born', /^(?:公元)?([\d,]+)年出生$/], ['yearBC', /^公元前([\d,]+)年$/], ['year', /^([\d,]+)年$/],
  ['ageY', /^([\d,]+)岁$/], ['ageYM', /^([\d,]+)岁([\d,]+)个月$/], ['ageM', /^([\d,]+)个月$/], ['yearsMonths', /^岁([\d,]+)个月$/],
  ['collected', /^已收录 ([\d,]+) 张卡 · ([\d,]+) 张已收藏$/], ['rankAria', /^(\w+) ([\d,]+)，查看卡片排名$/],
  ['attrAria', /^(.+)，([\d,]+) 分(?:，(\w+)级)?，超越了 ([\d.]+)% 的人类，查看排名$/],
  ['giftQuota', /^今日已领取 (\d+) \/ (\d+) 份礼物$/],
  ['shelfReset', /^货架重置$/], ['goldLv', /^([\d,]+)级可免费领取$/],
  ['g_open', /^开启 ([\d,]+) 包$/], ['g_cards', /^拥有 ([\d,]+) 张卡$/], ['g_level', /^升到 ([\d,]+) 级$/], ['g_tier', /^拥有 ([\d,]+) 张 (R|SR|SSR|UR)$/], ['g_rainbow', /^集齐 ([\d,]+) 种稀有度$/],
  ['g_places', /^收集 ([\d,]+) 个地区的人$/], ['g_home', /^同一个地区收集 ([\d,]+) 人$/], ['g_eras', /^五个时代各收集 ([\d,]+) 人$/], ['g_old', /^收集 ([\d,]+) 个公元前 5000 年以前出生的人$/],
  ['g_now', /^收集 ([\d,]+) 个 1950 年以后出生的人$/], ['g_roles', /^收集 ([\d,]+) 种职业$/], ['g_elders', /^收集 ([\d,]+) 位活过 80 岁的人$/], ['g_century', /^收集 ([\d,]+) 位活过 100 岁的人$/],
  ['g_babies', /^收集 ([\d,]+) 个不满 1 岁的人$/], ['g_talents', /^收集 ([\d,]+) 种不同的天赋$/], ['g_gifted', /^拥有 ([\d,]+) 张带 3 个以上天赋的卡$/], ['g_genius', /^拥有 ([\d,]+) 个 SSR 以上的天赋$/],
  ['g_peak', /^拥有 ([\d,]+) 张单项属性达到 SSR 的卡$/], ['g_hex', /^拥有 ([\d,]+) 张六项属性都不低于 60 的卡$/], ['g_attr', /^拥有 ([\d,]+) 张(.+)达到 R 的卡$/],
  ['g_kinds', /^开过 ([\d,]+) 种卡包$/], ['g_ten', /^开启 ([\d,]+) 个 10 张的卡包$/], ['g_gold', /^开启 ([\d,]+) 个黄金包$/], ['g_blue', /^开启 ([\d,]+) 个稀有类卡包$/],
  ['g_twin', /^([\d,]+) 次在一包里开出 2 张以上 SR$/], ['g_hot', /^连续 ([\d,]+) 包都开出 R 以上$/], ['g_dry', /^连续 ([\d,]+) 包只开出 N$/], ['g_night', /^在凌晨 0–5 点开启 ([\d,]+) 包$/],
  ['g_dawn', /^在清晨 5–8 点开启 ([\d,]+) 包$/], ['g_streak', /^连续 ([\d,]+) 天开包$/], ['g_market', /^在市场领取 ([\d,]+) 包$/], ['g_refresh', /^刷新货架 ([\d,]+) 次$/],
  ['g_past', /^回忆起 ([\d,]+) 个前世$/], ['g_namesake', /^找到 ([\d,]+) 个同名的人$/], ['g_fav', /^收藏 ([\d,]+) 张卡$/], ['g_shares', /^分享 ([\d,]+) 次卡片$/], ['g_gifts', /^领取 ([\d,]+) 份礼物$/],
  ['g_total', /^获得 ([\d,]+) 个奖杯$/],
  ['expGain', /^(.+) exp\+([\d,]+)$/], ['pastOf', /^(.+)的前世是：$/],
  ['packN', /^(.+包) ([\d,]+)张$/], ['rarePack', /^稀有(.+)包$/], ['pack', /^(.+)包$/],
];

let LANG = 'zh';
const LANG_KEY = 'archive-lang';

function langSupported(code) {
  return LANGS.some(([available]) => available === code);
}

function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (langSupported(saved)) return saved;
  } catch {}
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const locale of preferred) {
    if (!locale) continue;
    const [base, variant] = locale.toLowerCase().split(/[-_]/);
    const code = base === 'zh' && ['hant', 'tw', 'hk', 'mo'].includes(variant) ? 'zh-Hant' : base;
    if (langSupported(code)) return code;
  }
  return 'en';
}

const HAN = /[\u4e00-\u9fff]/;

function trIn(lang, s) {
  const pack = I18N[lang];
  if (!pack) return null;
  const hit = pack.words[s];
  if (hit !== undefined) return hit;
  if (s.startsWith('「') && s.endsWith('」')) {
    const wish = s.slice(1, -1);
    const translation = (lang === 'en' ? historicalProfileWishes.get(wish) : null) ?? pack.words[wish];
    return translation && translation !== wish ? pack.pats.quote.replace('$1', () => translation) : null;
  }
  for (const [id, re] of I18N_PATS) {
    const m = s.match(re);
    if (!m) continue;
    const tpl = pack.pats[id];
    if (tpl === undefined) continue;
    const num = x => /^\d{1,3}(,\d{3})+$/.test(x) ? Number(x.replace(/,/g, '')).toLocaleString(lang === 'zh-Hant' ? 'zh' : lang) : x;
    return typeof tpl === 'function'
      ? tpl(...m.slice(1).map(x => x === undefined ? x : HAN.test(x) ? tr(x, lang) : (/^[\d,]+$/.test(x) ? x.replace(/,/g, '') : x)))
      : tpl.replace(/\$(\d)/g, (_, i) => {
          const x = m[i] ?? '';
          return HAN.test(x) ? tr(x, lang) : num(x);
        });
  }
  if (s.includes(' · ')) {
    return s.split(' · ').map(p => tr(p, lang)).join(' · ');
  }
  return null;
}

function tr(s, lang = LANG) {
  if (lang === 'zh' || !s || !HAN.test(s)) return s;
  if (lang === 'zh-Hant') return I18N[lang]?.words?.[s] ?? toHant(s);
  const t = s.trim();
  if (!t) return s;
  if (lang !== 'zh-Hant') {
    const latin = NAME_LATIN.get(t);
    if (latin) {
      const n = localName(t, lang) ?? latin;
      return t === s ? n : s.replace(t, n);
    }
  }
  let out = trIn(lang, t) ?? (lang !== 'en' ? trIn('en', t) : null);
  if (out === null) return s;
  const post = I18N[lang]?.post;
  if (post) out = post(out);
  return t === s ? out : s.replace(t, out);
}

const I18N_ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
const i18nSrc = new WeakMap();

function trNode(node) {
  if ((node.nodeType === 1 ? node : node.parentElement)?.closest('#binderSort')) return;
  if (node.nodeType === 3) {
    const v = node.nodeValue, known = i18nSrc.get(node);
    if (known && v === known.out) return;
    const src = known && v === known.out ? known.src : v;
    if (!HAN.test(src) && !known) return;
    const out = tr(src);
    i18nSrc.set(node, { src, out });
    if (out !== v) node.nodeValue = out;
  } else if (node.nodeType === 1) {
    if (node.closest('script,style')) return;
    for (const a of I18N_ATTRS) {
      const v = node.getAttribute(a);
      if (!v) continue;
      const key = '__i18n_' + a, known = node[key];
      if (known && v === known.out) continue;
      if (!HAN.test(v)) continue;
      const out = tr(v);
      node[key] = { src: v, out };
      if (out !== v) node.setAttribute(a, out);
    }
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, I18N_SKIP);
    let n = w.nextNode();
    while (n) {
      if (n.nodeType === 3) trNode(n);
      else if (n !== node) {
        for (const a of I18N_ATTRS) if (n.hasAttribute(a)) trAttrs(n);
      }
      n = w.nextNode();
    }
  }
}

function trAttrs(el) {
  if (el.id === 'binderSort') return;
  for (const a of I18N_ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const key = '__i18n_' + a, known = el[key];
    if (known && v === known.out) continue;
    if (!HAN.test(v)) continue;
    const out = tr(v);
    el[key] = { src: v, out };
    if (out !== v) el.setAttribute(a, out);
  }
}

const I18N_SKIP = {
  acceptNode: n => n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.id === 'binderSort'
    ? NodeFilter.FILTER_REJECT
    : NodeFilter.FILTER_ACCEPT,
};

let i18nObserver = null;
function i18nWatch() {
  i18nObserver?.disconnect();
  if (LANG === 'zh') return;
  trNode(document.body);
  i18nObserver = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') trAttrs(m.target);
      else {
        for (const n of m.addedNodes) {
          if (n.nodeType === 3 || (n.nodeType === 1 && !n.closest?.('script,style'))) trNode(n);
        }
      }
    }
  });
  i18nObserver.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: I18N_ATTRS,
  });
}

function i18nRestore() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, I18N_SKIP);
  let n = w.currentNode;
  while (n) {
    if (n.nodeType === 3) {
      const k = i18nSrc.get(n);
      if (k && n.nodeValue === k.out) n.nodeValue = k.src;
      i18nSrc.delete(n);
    } else {
      for (const a of I18N_ATTRS) {
        const k = n['__i18n_' + a];
        if (k && n.getAttribute(a) === k.out) n.setAttribute(a, k.src);
        delete n['__i18n_' + a];
      }
    }
    n = w.nextNode();
  }
}

let _langSeq = 0;
function applyLang(code, saveChoice = true) {
  i18nObserver?.disconnect();
  i18nRestore();
  LANG = code;
  document.documentElement.lang = code;
  const heading = byId('gameTitle');
  heading.firstElementChild.textContent = tr('1000亿');
  heading.lastChild.nodeValue = tr('分之一');
  byId('gameTagline').textContent = tr('从地球历史上的所有人类中抽一个！');
  document.title = tr('1000亿分之一');
  if (saveChoice) {
    try { localStorage.setItem(LANG_KEY, code); } catch {}
  }
  i18nWatch();
  document.dispatchEvent(new Event('langchange'));
}

function setLang(code, saveChoice = true) {
  const seq = ++_langSeq;
  if (code === 'zh' || I18N[code]?.ready) {
    applyLang(code, saveChoice);
    return Promise.resolve(true);
  }
  return ensureLocale(code).then(ok => {
    if (seq !== _langSeq) return false;
    applyLang(ok ? code : 'zh', saveChoice);
    return ok;
  });
}

const LANG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="3.5" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.6 12.6 8.5 6.3l2.9 6.3M6.6 10.5h3.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.5" y="8.5" width="12" height="12" rx="3" fill="#fffdf8" stroke="currentColor" stroke-width="1.5"/><text x="15.5" y="18.3" text-anchor="middle" font-size="8.6" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">文</text></svg>';
