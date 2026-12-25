/* ============================================================
   juan.js —— 「一条河，一卷书」的全部交互（中文版与 en/ 共用）
   数据：project-data.js（window.PROJECTS）、detail-copy.js（window.DETAIL_COPY）
   目录：1 工具与用语  2 状态与视图  3 河  4 序章  5 壹章  6 贰章
         7 叁章与跋  8 案例长卷  9 章节跟踪与地址  10 启动
   正文一律来自数据文件与 HTML；这里只有界面用语（T）。
   ============================================================ */
(() => {
  'use strict';
  const D = document, H = D.documentElement;
  const EN = (H.lang || '').toLowerCase().startsWith('en');
  const ROOT = EN ? '../' : '';
  const PROJECTS = window.PROJECTS || [];
  const $ = (s, r = D) => r.querySelector(s);
  const $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const CH = ['xu', 'laichu', 'suozuo', 'xingji', 'ba'];
  const mq = q => (window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener() {} });
  const REDUCE = mq('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = mq('(max-width: 860px)');
  const HOVER = mq('(hover: hover)').matches;

  /* ---------- 1 工具与用语 ---------- */
  const esc = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pad = n => String(n).padStart(2, '0');
  const width = v => [...String(v)].reduce((n, ch) => n + (/[⺀-鿿＀-￯]/.test(ch) ? 2 : 1), 0);
  const tier = v => (width(v) <= 7 ? '' : width(v) <= 13 ? 'l' : 'm');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const store = (area, key, val) => { try { if (val === undefined) return window[area].getItem(key); window[area].setItem(key, val); } catch (e) { return null; } };

  const XHS = 'https://www.rednote.com/user/profile/621045b5000000001000551c?xsec_token=YBAscSBb7DogEf7xL6TUskuN_zxDSFUOI3pcyQJfAgFfo=&xsec_source=app_share&xhsshare=WeixinSession&shareRedId=ODgzMDc6Rj42NzUyOTgwNjczOTc5OjdM&apptime=1796878183&share_id=dc2d6837e27349d4a33086871f9a3816&share_channel=wechat&track_code=84UoHokRZCr&wechatWid=32c18bed15ab37d565f08142434e76a6&wechatOrigin=menu';
  const T = EN ? {
    cats: { product: 'AI Products & Interaction', culture: 'Digital Humanities & Cultural Technology', strategy: 'User Research & Strategy', growth: 'Content & Growth' },
    unroll: 'Unroll', close: 'Close', prev: 'Previous', next: 'Next', copied: 'Copied', plain: '✦',
    segs: ['Title', 'Brief', 'Results', 'Demo', 'Story', 'Materials', 'More'],
    nums: ['1', '2', '3', '4', '5', '6'],
    role: 'Role', repo: 'View GitHub repository', live: n => `Try the live experience${n ? ` (${n})` : ''}`,
    noVideo: 'Your browser does not support video playback.', videoCap: 'Demo video', imageAlt: t => `${t} project visual`,
    vKick: 'Version history', vHead: 'From VR game to web game', vLead: 'Version 1 is the VR game that received both hackathon awards. Version 2 is the optimized browser-based web game. Both live experiences and demos remain available.', vDemo: l => l + ' demo', vPlay: 'Play online',
    tip: 'Scroll sideways · ← → by section', dialog: t => `Case study: ${t}`, zoomClose: 'Close image',
    social: { kick: 'Cultural notes', heading: '夜行衣🍳', lead: 'Notes on study, campus life, and cross-strait culture.', xhsAlt: 'Xiaohongshu profile for 夜行衣', xhsTitle: 'Xiaohongshu · 夜行衣🍳', xhsText: 'Study notes, exam preparation, and campus life.', xhsLink: 'Visit profile ↗', wxAlt: 'WeChat Channels content performance', wxTitle: 'WeChat Channels', wxText: 'Cross-strait observations, everyday video, and people.', wxLink: 'Content record' }
  } : {
    cats: { product: 'AI 产品与交互', culture: '数字人文与文化科技', strategy: '用户研究与策略', growth: '内容与增长' },
    unroll: '展卷', close: '收卷', prev: '上一卷', next: '下一卷', copied: '已复制', plain: '灯',
    segs: ['引首', '题记', '数据', '画心', '项目经过', '成果与材料', '拖尾'],
    nums: ['一', '二', '三', '四', '五', '六'],
    role: '项目角色', repo: '查看 GitHub 仓库', live: n => `在线体验${n ? `（${n}）` : ''}`,
    noVideo: '你的浏览器暂不支持播放该视频。', videoCap: '演示视频', imageAlt: t => `${t}项目视觉`,
    vKick: '版本演进', vHead: '从 VR 游戏到 Web 游戏', vLead: '第一版是获得黑客松双赛道奖项的 VR 游戏；第二版是面向浏览器的 Web 游戏优化升级版。两代体验与演示均保留。', vDemo: l => l + '演示视频', vPlay: '在线体验',
    tip: '滚轮横向浏览 · ← → 逐段', dialog: t => `案例长卷：${t}`, zoomClose: '关闭图片',
    social: { kick: '文化观察', heading: '夜行衣🍳', lead: '记录专业学习、校园生活与两岸文化观察。', xhsAlt: '小红书账号夜行衣主页', xhsTitle: '小红书 · 夜行衣🍳', xhsText: '专业学习、备考经验与校园生活。', xhsLink: '访问主页 ↗', wxAlt: '微信视频号内容运营数据', wxTitle: '微信视频号', wxText: '两岸文化观察、日常影像与人物记录。', wxLink: '内容记录' }
  };

  /* ---------- 2 状态与视图 ---------- */
  const S = { view: H.dataset.view === 'index' ? 'index' : 'scroll', chapter: 'xu', stream: 'all', openCase: null };
  let layoutTimer = 0;
  const layoutSoon = (ms = 120) => { clearTimeout(layoutTimer); layoutTimer = setTimeout(layout, ms); };

  function setView(v, save) {
    if (v !== 'index') v = 'scroll';
    S.view = v; H.dataset.view = v;
    if (save) store('localStorage', 'juan-view', v);
    $$('[data-view-toggle]').forEach(b => { b.setAttribute('aria-pressed', v === 'index'); b.classList.toggle('on', v === 'index'); });
    $$('[data-view-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.viewSet === v));
    juan.el?.classList.toggle('sheet', isSheet());
  }
  function switchView(v) {
    const keep = S.chapter;
    setView(v, true); arrange(); layout();
    if (keep !== 'xu') $('#' + keep)?.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- 3 河：一条贯穿全页的 SVG 路径，随滚动画出 ---------- */
  // 每章用一个 .lane 元素（由 CSS 定位）告诉河该从哪里流过；河在 lane 内左右摆动，lane 之间平滑过渡
  function riverPoints(lanes, W, period, step = 80) {
    if (!lanes.length) return [];
    const amp = L => Math.max(0, L.hw - W / 2);
    const at = y => {
      for (let i = 0; i < lanes.length; i++) {
        const L = lanes[i];
        if (y > L.bot && i < lanes.length - 1) continue;
        if (i === 0 || y >= L.top) return [L.cx, amp(L)];
        const A = lanes[i - 1], gap = L.top - A.bot, t = gap > 0 ? smooth((y - A.bot) / gap) : 1;
        return [A.cx + (L.cx - A.cx) * t, amp(A) + (amp(L) - amp(A)) * t];
      }
    };
    const pts = [], y0 = lanes[0].top, y1 = lanes[lanes.length - 1].bot;
    for (let y = y0; y <= y1; y += step) { const [cx, a] = at(y); pts.push([cx + a * Math.sin(y / period * Math.PI * 2 + 1.1), y]); }
    return pts;
  }
  // Catmull-Rom 样条转三次贝塞尔
  function pathD(p) {
    if (p.length < 2) return '';
    const f = n => n.toFixed(1);
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d;
  }

  const river = { svg: null, len: 0, table: [], drawn: 0, target: 0, far: 0, raf: 0, hold: false, rewind: false, W: 58, top: 0 };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const el = D.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent?.appendChild(el); return el; };

  function buildRiver() {
    const main = $('#main'); if (!main) return;
    if (!river.svg) { river.svg = svgEl('svg', { class: 'river', 'aria-hidden': 'true', focusable: 'false' }); main.prepend(river.svg); }
    const svg = river.svg; svg.textContent = ''; river.len = 0; river.table = [];
    if (S.view === 'index') return;
    const mr = main.getBoundingClientRect();
    const lanes = $$('.lane', main).map(el => { const r = el.getBoundingClientRect(); return { cx: r.left - mr.left + r.width / 2, hw: r.width / 2, top: r.top - mr.top, bot: r.bottom - mr.top }; })
      .filter(l => l.bot - l.top > 10 && l.hw > 0).sort((a, b) => a.top - b.top);
    if (lanes.length < 2) return;
    const small = MOBILE.matches, W = river.W = small ? 20 : mr.width < 1200 ? 44 : 58;
    const d = pathD(riverPoints(lanes, W, small ? 420 : 640));
    const y0 = lanes[0].top, y1 = lanes[lanes.length - 1].bot, span = y1 - y0;
    svg.setAttribute('width', mr.width); svg.setAttribute('height', mr.height);
    const defs = svgEl('defs', {}, svg);
    const grad = (id, color, op) => {
      const g = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: y0, x2: 0, y2: y1 }, defs);
      [[0, 0], [Math.min(.2, 170 / span), op], [1 - Math.min(.3, 520 / span), op], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g));
      return `url(#${id})`;
    };
    const clip = svgEl('rect', { x: -100, y: 0, width: mr.width + 200, height: 0 }, svgEl('clipPath', { id: 'rv-clip' }, defs));
    const draw = [
      svgEl('path', { d, stroke: grad('rv-a', '#5FA8A3', .3), 'stroke-width': W }, svg),
      svgEl('path', { d, stroke: grad('rv-b', '#9CCFC8', .5), 'stroke-width': W * .58 }, svg),
      svgEl('path', { d, stroke: grad('rv-c', '#D4A548', .65), 'stroke-width': 1.4, transform: `translate(${-(W / 2 + 3)} 0)` }, svg),
      svgEl('path', { d, stroke: 'url(#rv-c)', 'stroke-width': 1.4, transform: `translate(${W / 2 + 3} 0)` }, svg)
    ];
    const g = svgEl('g', { 'clip-path': 'url(#rv-clip)' }, svg);
    if (!small && !REDUCE) {
      svgEl('path', { d, class: 'flow', stroke: grad('rv-d', '#FFFFFF', .65), 'stroke-width': 1.6, 'stroke-dasharray': '26 94', transform: `translate(${-W * .16} 0)` }, g);
      svgEl('path', { d, class: 'flow b', stroke: 'url(#rv-c)', 'stroke-width': 1.2, 'stroke-dasharray': '18 102', transform: `translate(${W * .2} 0)` }, g);
    }
    const base = draw[0], len = river.len = base.getTotalLength ? base.getTotalLength() : 0;
    for (let l = 0; l <= len; l += 40) { const pt = base.getPointAtLength(l); river.table.push([l, pt.y, pt.x]); }
    river.table.push([len, y1, river.table.length ? river.table[river.table.length - 1][2] : 0]);
    draw.forEach(p => { p.setAttribute('stroke-dasharray', `${len} ${len}`); });
    river.draw = draw; river.clip = clip; river.top = mr.top + window.scrollY;
    // 重排后保持已画出的最远处
    river.drawn = river.target = lenAtY(river.far);
    paintRiver(); aimRiver();
  }
  function rowAtY(y) {
    const t = river.table; if (!t.length) return null;
    if (y <= t[0][1]) return t[0];
    for (let i = 1; i < t.length; i++) if (t[i][1] >= y) { const a = t[i - 1], b = t[i], k = (y - a[1]) / ((b[1] - a[1]) || 1); return [a[0] + (b[0] - a[0]) * k, y, a[2] + (b[2] - a[2]) * k]; }
    return t[t.length - 1];
  }
  const lenAtY = y => { const r = rowAtY(y); return r ? r[0] : 0; };
  const yAtLen = l => { const t = river.table; for (let i = 1; i < t.length; i++) if (t[i][0] >= l) { const a = t[i - 1], b = t[i], k = (l - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * k; } return t.length ? t[t.length - 1][1] : 0; };
  function paintRiver() {
    if (!river.len) return;
    river.draw.forEach(p => p.setAttribute('stroke-dashoffset', (river.len - river.drawn).toFixed(1)));
    river.clip.setAttribute('height', Math.max(0, yAtLen(river.drawn) - river.W * .5).toFixed(1));
  }
  // 河始终领先视口中线一段，像在带路；回滚不倒收，只有回卷首才倒收
  function aimRiver() {
    if (!river.len || river.hold) return;
    const y = window.scrollY - river.top + window.innerHeight * .72;
    if (river.rewind) { river.far = y; if (window.scrollY < 40) river.rewind = false; }
    else river.far = Math.max(river.far, y);
    river.target = lenAtY(river.far);
    if (!river.raf) river.raf = requestAnimationFrame(stepRiver);
  }
  function stepRiver() {
    river.raf = 0;
    const gap = river.target - river.drawn;
    if (Math.abs(gap) < 1 || REDUCE) river.drawn = river.target; else river.drawn += gap * .07;
    paintRiver();
    if (river.drawn !== river.target) river.raf = requestAnimationFrame(stepRiver);
  }

  /* 贰章分水：四条支流从方向标签流入河 */
  function buildFork() {
    const wrap = $('.suozuo .wrap'), svg = $('.fork'), lane = $('.lanterns .lane');
    if (!wrap || !svg || !lane) return;
    svg.textContent = '';
    if (S.view === 'index' || MOBILE.matches || !river.len) return;
    const wr = wrap.getBoundingClientRect(), main = $('#main').getBoundingClientRect();
    const ty = lane.getBoundingClientRect().top + 50, row = rowAtY(ty - main.top);
    if (!row) return;
    const tx = row[2] + main.left - wr.left, tY = ty - wr.top;
    $$('.streams button[data-stream]').forEach(b => {
      const s = b.dataset.stream; if (s === 'all') return;
      const r = b.getBoundingClientRect(), sx = r.left + r.width / 2 - wr.left, sy = r.bottom - wr.top;
      svgEl('path', { d: `M${sx.toFixed(1)} ${sy.toFixed(1)}C${sx.toFixed(1)} ${(sy + (tY - sy) * .55).toFixed(1)} ${tx.toFixed(1)} ${(tY - (tY - sy) * .6).toFixed(1)} ${tx.toFixed(1)} ${tY.toFixed(1)}`, stroke: `var(--c-${s})`, 'data-stream': s, class: S.stream === s ? 'on' : '' }, svg);
    });
    svg.classList.toggle('picked', S.stream !== 'all');
  }

  let tops = [];
  function layout() {
    buildRiver(); buildFork();
    tops = CH.map(id => { const el = $('#' + id); return el ? el.getBoundingClientRect().top + window.scrollY : 0; });
    track();
  }

  /* ---------- 4 序章：开场、视差、启卷 ---------- */
  function initIntro() {
    const xu = $('#xu'); if (!xu) return;
    const done = () => { H.classList.remove('intro', 'intro-short', 'intro-skip'); store('sessionStorage', 'juan-intro', '1'); river.hold = false; aimRiver(); off(); };
    const skip = e => { if (e.type === 'keydown' && e.key === 'Tab') return; H.classList.add('intro-skip'); setTimeout(done, 60); };
    const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const off = () => evs.forEach(n => window.removeEventListener(n, skip));
    if (H.classList.contains('intro')) {
      river.hold = true; // 河等人物出现后再流出
      setTimeout(() => { river.hold = false; aimRiver(); }, 1700);
      setTimeout(done, 4400);
      evs.forEach(n => window.addEventListener(n, skip, { passive: true }));
    } else setTimeout(done, 900);

    if (HOVER && !REDUCE) {
      let raf = 0, px = 0, py = 0;
      xu.addEventListener('mousemove', e => {
        const r = xu.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width - .5) * 2; py = ((e.clientY - r.top) / r.height - .5) * 2;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; xu.style.setProperty('--px', px.toFixed(3)); xu.style.setProperty('--py', py.toFixed(3)); });
      });
      xu.addEventListener('mouseleave', () => { xu.style.setProperty('--px', 0); xu.style.setProperty('--py', 0); });
    }
    const cta = $('.cta', xu);
    cta?.addEventListener('click', e => {
      e.preventDefault(); cta.classList.add('go');
      setTimeout(() => { $('#laichu')?.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth' }); setTimeout(() => cta.classList.remove('go'), 900); }, REDUCE ? 0 : 300);
    });
  }

  /* ---------- 5 壹章：岸边物件 ---------- */
  function initShore() {
    $$('.shore .it').forEach((el, i) => { el.style.gridRow = (i + 1) + ' / span 2'; });
    $$('[data-pluck]').forEach(b => b.addEventListener('click', () => { b.classList.remove('pluck'); void b.offsetWidth; b.classList.add('pluck'); }));
    $$('[data-open]').forEach(b => b.addEventListener('click', () => go(b.dataset.open, b, b.dataset.seg)));
  }

  /* ---------- 6 贰章：河灯与支流 ---------- */
  function lanternHTML(p, i) {
    const m = (p.metrics && p.metrics[0]) || ['', ''];
    const pic = p.image || p.videoPoster; // 项目原有封面；没有封面的用素灯
    const art = pic ? `<img class="lan-img" src="${esc(pic)}" alt="" loading="lazy" decoding="async" draggable="false">` : `<span class="lan-img plain" aria-hidden="true">${T.plain}</span>`;
    return `<li class="lan rv" data-id="${p.id}" data-cats="${p.categories.join(' ')}"><a class="lan-a" href="#suozuo/${p.id}">${art}`
      + `<span class="lan-t"><i>${pad(i + 1)}</i><b>${esc(p.title)}</b></span>`
      + `<span class="lan-m"><b>${esc(m[0])}</b><small>${esc(m[1])}</small></span>`
      + `<span class="lan-r">${esc(p.year)} · ${esc(p.role)}</span>`
      + `<span class="lan-s">${esc(p.summary)}</span>`
      + `<span class="lan-go" aria-hidden="true">${T.unroll} →</span>`
      + `<span class="tassels" aria-hidden="true">${p.categories.map(c => `<i class="c-${c}"></i>`).join('')}</span></a></li>`;
  }
  function initLanterns() {
    const list = $('#lanterns'); if (!list) return;
    list.insertAdjacentHTML('beforeend', PROJECTS.map(lanternHTML).join(''));
    $$('.streams button[data-stream]').forEach(b => {
      const s = b.dataset.stream, n = s === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.categories.includes(s)).length;
      const i = $('i', b); if (i) i.textContent = n;
      b.addEventListener('click', () => setStream(S.stream === s ? 'all' : s));
    });
    setStream('all', true);
  }
  // 左右岸交替、上下错半格
  function arrange() {
    $$('#lanterns .lan').filter(el => !el.hidden).forEach((el, i) => {
      el.style.gridRow = (i + 1) + ' / span 2'; el.classList.toggle('l', i % 2 === 0); el.classList.toggle('r', i % 2 === 1);
    });
  }
  let sinkTimer = 0;
  function setStream(s, first) {
    S.stream = s;
    $$('.streams button[data-stream]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stream === s));
    $('.streams')?.classList.toggle('picked', s !== 'all');
    $$('.fork path').forEach(p => p.classList.toggle('on', p.dataset.stream === s));
    $('.fork')?.classList.toggle('picked', s !== 'all');
    const lans = $$('#lanterns .lan');
    // 先让不属于该支流的灯沉下去，再重新排布、让属于的灯浮起
    lans.forEach(el => { el._ok = s === 'all' || el.dataset.cats.split(' ').includes(s); if (!el._ok) el.classList.add('sunk'); });
    clearTimeout(sinkTimer);
    const settle = () => {
      lans.forEach(el => { if (!el._ok) el.hidden = true; else if (el.hidden) { el.hidden = false; el.classList.add('sunk', 'in'); } });
      arrange(); layoutSoon(60);
      requestAnimationFrame(() => requestAnimationFrame(() => lans.forEach(el => { if (el._ok) el.classList.remove('sunk'); })));
    };
    if (first || REDUCE) settle(); else sinkTimer = setTimeout(settle, 300);
  }

  /* ---------- 7 叁章与跋：印章联动、复制邮箱 ---------- */
  function initTraces() {
    const tl = $$('.timeline li'), seals = $$('.seals li');
    const link = (from, to) => from.forEach(el => {
      const k = el.dataset.tl; if (k == null || k === '') return;
      const on = v => () => to.filter(o => o.dataset.tl === k).forEach(o => o.classList.toggle('hl', v));
      el.addEventListener('mouseenter', on(true)); el.addEventListener('mouseleave', on(false));
      el.addEventListener('focusin', on(true)); el.addEventListener('focusout', on(false));
    });
    link(seals, tl); link(tl, seals);
    $$('.seals .stamp').forEach((s, i) => { s.style.setProperty('--n', i); s.style.setProperty('--rot', [-3, 2, -1, 3, -2, 1, -3][i % 7] + 'deg'); });

    const mail = $('.mail a'), tip = $('.copied');
    mail?.addEventListener('click', e => {
      const addr = mail.dataset.copy; if (!addr || !navigator.clipboard?.writeText) return;
      e.preventDefault();
      navigator.clipboard.writeText(addr).then(() => {
        if (!tip) return; tip.textContent = T.copied; tip.classList.add('show');
        clearTimeout(tip._t); tip._t = setTimeout(() => tip.classList.remove('show'), 1600);
      }).catch(() => { location.href = mail.href; });
    });
    $$('[data-home]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); river.rewind = true; window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); history.replaceState(null, '', location.pathname + location.search); }));
  }

  /* ---------- 8 案例长卷 ---------- */
  const juan = { el: null, track: null, prog: null, idx: -1, pushed: false, trigger: null, timer: 0 };
  const isSheet = () => MOBILE.matches || S.view === 'index';

  function caseHTML(p, i, all) {
    const seg = (n, k, body) => `<section class="seg s${k}" data-seg="${k}" aria-label="${T.segs[k]}">${body}</section>`;
    const out = [];
    const sub = p.en && p.en !== p.title ? `<p class="en">${esc(p.en)}</p>` : '';
    out.push(seg(0, 0, `<p class="kick">${p.categories.map(c => T.cats[c]).join(' · ')} · ${esc(p.year)}</p><h2 id="juan-title" tabindex="-1"${width(p.title) > 16 ? ' class="long"' : ''}>${esc(p.title)}</h2>${sub}`));
    const hasV = Array.isArray(p.versions) && p.versions.length > 0; // 多版本项目（如《惊梦》）：入口放在各版本下
    const links = [
      p.repo ? `<a class="btn small" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">${T.repo} <span>↗</span></a>` : '',
      p.link && !hasV ? `<a class="btn small" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">${T.live(p.linkNote)} <span>↗</span></a>` : ''
    ].join('');
    out.push(seg(1, 1, `<p class="role"><small>${T.role}</small>${esc(p.role)}</p><div class="tags">${(p.tags || []).map(t => `<i>${esc(t)}</i>`).join('')}</div><p class="sum">${esc(p.summary)}</p>${links ? `<div class="links">${links}</div>` : ''}`));
    out.push(seg(2, 2, (p.metrics || []).map(([v, l]) => `<div class="metric"><b class="${tier(v)}">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')));
    // 画心：多版本项目逐版展示；否则演示视频或封面；都没有就不设这一段
    const video = (src, poster) => `<video controls playsinline preload="metadata" controlslist="nodownload noremoteplayback" disablepictureinpicture disableremoteplayback draggable="false"${poster ? ` poster="${esc(poster)}"` : ''}><source src="${esc(src)}">${T.noVideo}</video>`;
    if (hasV) {
      out.push(seg(3, 3, `<div class="vers"><div class="vhead"><p class="kick">${T.vKick}</p><h3>${T.vHead}</h3><p>${T.vLead}</p></div>` + p.versions.map(v => `<article class="ver"><header><p class="kick">${esc(v.platform)}</p><h3>${esc(v.label)}</h3>${v.badge ? `<span class="badge">${esc(v.badge)}</span>` : ''}</header><div class="media wm is-video">${video(v.video, v.poster)}</div><p class="cap">${esc(v.demoLabel || T.vDemo(v.label))}</p><p class="vnote">${esc(v.note)}</p>${v.link ? `<a class="btn small" href="${esc(v.link)}" target="_blank" rel="noopener noreferrer">${esc(v.linkNote || T.vPlay)} <span>↗</span></a>` : ''}</article>`).join('') + '</div>'));
    } else if (p.video) {
      out.push(seg(3, 3, `<div class="media wm is-video">${video(p.video, p.videoPoster || p.image)}</div><p class="cap">${T.videoCap}</p>`));
    } else if (p.image) {
      out.push(seg(3, 3, `<div class="media wm"><img src="${esc(p.image)}" alt="${esc(T.imageAlt(p.title))}" decoding="async" draggable="false"></div>`));
    }
    const steps = window.DETAIL_COPY?.[p.id] || Object.values(window.STAR_STORIES?.[p.id] || {}).map(text => ({ title: '', text }));
    if (steps.length) out.push(seg(4, 4, steps.map((s, k) => `<article class="step"><b aria-hidden="true">${T.nums[k] || k + 1}</b>${s.title ? `<h3>${esc(s.title)}</h3>` : ''}<p>${esc(s.text)}</p></article>`).join('')));
    if (p.gallery?.length) out.push(seg(5, 5, p.gallery.map(g => `<figure class="ev"><a class="zoom wm" href="${esc(g.image)}" data-cap="${esc(g.caption)}"><img src="${esc(g.image)}" alt="${esc(g.caption)}" loading="lazy" decoding="async" draggable="false"></a><figcaption>${esc(g.caption)}</figcaption></figure>`).join('')));
    const So = T.social;
    const social = p.id === 'personal-content' ? `<div class="social"><div class="social-head"><p class="kick">${So.kick}</p><h3>${So.heading}</h3><p>${So.lead}</p></div>`
      + `<a class="card" href="${esc(XHS)}" target="_blank" rel="noopener noreferrer"><span class="pic"><img src="${ROOT}assets/social/xiaohongshu.jpg" alt="${esc(So.xhsAlt)}" loading="lazy" decoding="async" draggable="false"></span><h4>${So.xhsTitle}</h4><p>${So.xhsText}</p><span>${So.xhsLink}</span></a>`
      + `<article class="card"><span class="pic"><img src="${ROOT}assets/projects/personal-content-wechat-channel.jpg" alt="${esc(So.wxAlt)}" loading="lazy" decoding="async" draggable="false"></span><h4>${So.wxTitle}</h4><p>${So.wxText}</p><span>${So.wxLink}</span></article></div>` : '';
    const at = k => all[(k + all.length) % all.length], pv = at(i - 1), nx = at(i + 1);
    const pager = `<nav class="pager" aria-label="${T.segs[6]}">${all.length > 1 ? `<button type="button" data-swap="${pv.id}"><small>← ${T.prev}</small><b>${esc(pv.title)}</b></button><button type="button" data-swap="${nx.id}"><small>${T.next} →</small><b>${esc(nx.title)}</b></button>` : ''}<button type="button" class="shut" data-close>${T.close} ×</button></nav>`;
    out.push(seg(6, 6, social + pager));
    return out.join('');
  }

  function createJuan() {
    const el = juan.el = D.createElement('div');
    el.className = 'juan'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'juan-title');
    el.innerHTML = `<div class="juan-dim" data-close></div><button type="button" class="juan-close" data-close>${T.close} ×</button>`
      + `<div class="juan-roll"><i class="rod l" aria-hidden="true"></i><div class="juan-paper"><div class="juan-track" tabindex="0"></div></div><i class="rod r" aria-hidden="true"></i></div>`
      + `<nav class="juan-prog"></nav><p class="juan-tip" aria-hidden="true">${T.tip}</p>`;
    D.body.appendChild(el);
    const track = juan.track = $('.juan-track', el); juan.prog = $('.juan-prog', el);

    el.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-close]')) return requestClose();
      const sw = t.closest('[data-swap]'); if (sw) return swapCase(sw.dataset.swap);
      const pg = t.closest('.juan-prog button'); if (pg) return toSeg(+pg.dataset.to);
      const z = t.closest('.zoom'); if (z) { e.preventDefault(); if (!juan.dragged) lightbox(z.getAttribute('href'), z.dataset.cap, z); }
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); if ($('.lightbox')) return $('.lightbox').click(); return requestClose(); }
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest('video') && !el.classList.contains('sheet')) { e.preventDefault(); toSeg(segNow() + (e.key === 'ArrowRight' ? 1 : -1)); }
      if (e.key === 'Tab') { // 焦点锁在卷内
        const f = $$('a[href],button,video,[tabindex]:not([tabindex="-1"])', el).filter(n => n.getClientRects().length);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    // 滚轮纵向转横向；若指针下有还能纵向滚动的栏，先让它滚
    track.addEventListener('wheel', e => {
      if (el.classList.contains('sheet') || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const inner = e.target.closest('.step,.sum');
      if (inner && inner.scrollHeight > inner.clientHeight + 1) { const up = e.deltaY < 0; if (up ? inner.scrollTop > 0 : inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1) return; }
      e.preventDefault(); track.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
    }, { passive: false });
    // 按住拖动
    let down = null;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || el.classList.contains('sheet') || e.target.closest('video,button,a:not(.zoom)')) return; down = { x: e.clientX, left: track.scrollLeft }; juan.dragged = false; });
    window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 5) { juan.dragged = true; track.classList.add('drag'); } if (juan.dragged) track.scrollLeft = down.left - dx; });
    window.addEventListener('pointerup', () => { if (!down) return; down = null; track.classList.remove('drag'); setTimeout(() => { juan.dragged = false; }, 0); });
    let raf = 0;
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; markSeg(); pauseHidden(); }); }, { passive: true });
    MOBILE.addEventListener?.('change', () => { el.classList.toggle('sheet', isSheet()); markSeg(); });
  }
  const segs = () => $$('.seg', juan.track);
  function segNow() {
    const t = juan.track, sheet = juan.el.classList.contains('sheet'), list = segs();
    if (sheet ? t.scrollTop + t.clientHeight >= t.scrollHeight - 4 : t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) return list.length - 1;
    const pos = sheet ? t.scrollTop + t.clientHeight * .35 : t.scrollLeft + t.clientWidth * .45;
    let k = 0; list.forEach((s, i) => { if ((sheet ? s.offsetTop : s.offsetLeft) <= pos) k = i; });
    return k;
  }
  function markSeg() { const k = segNow(); $$('button', juan.prog).forEach((b, i) => { b.classList.toggle('on', i === k); b.classList.toggle('past', i < k); if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  function toSeg(k, instant) {
    const list = segs(); k = clamp(k, 0, list.length - 1); const s = list[k]; if (!s) return;
    const behavior = instant || REDUCE ? 'instant' : 'smooth';
    if (juan.el.classList.contains('sheet')) juan.track.scrollTo({ top: s.offsetTop - 56, behavior }); else juan.track.scrollTo({ left: s.offsetLeft - 34, behavior });
  }
  function pauseHidden() { // 画心离开超过一半时暂停
    const tr = juan.track.getBoundingClientRect();
    $$('video', juan.track).forEach(v => {
      if (v.paused) return; const r = v.getBoundingClientRect();
      const vis = Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)) * Math.max(0, Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top));
      if (vis < r.width * r.height * .5) v.pause();
    });
  }
  function fillCase(idx) {
    const p = PROJECTS[idx]; juan.idx = idx;
    juan.track.innerHTML = caseHTML(p, idx, PROJECTS);
    juan.el.setAttribute('aria-label', T.dialog(p.title));
    juan.prog.innerHTML = segs().map((s, i) => `<button type="button" data-to="${i}" aria-label="${T.segs[+s.dataset.seg]}"><i></i></button>`).join('');
    juan.track.scrollLeft = 0; juan.track.scrollTop = 0; markSeg();
  }
  function openCase(id, opt = {}) {
    const idx = PROJECTS.findIndex(p => p.id === id); if (idx < 0) return false;
    if (!juan.el) createJuan();
    const el = juan.el; clearTimeout(juan.timer);
    if (!S.openCase) juan.trigger = opt.trigger || D.activeElement;
    S.openCase = id; fillCase(idx);
    el.hidden = false; H.classList.add('locked'); el.classList.remove('closing'); el.classList.toggle('sheet', isSheet()); markSeg();
    el.style.setProperty('--half', ($('.juan-paper', el).getBoundingClientRect().width / 2).toFixed(0) + 'px');
    el.classList.add('opening'); juan.timer = setTimeout(() => el.classList.remove('opening'), 800);
    if (opt.seg != null && opt.seg !== '') { const k = segs().findIndex(s => s.dataset.seg === String(opt.seg)); if (k > 0) toSeg(k, true); }
    $('#juan-title', el)?.focus({ preventScroll: true });
    return true;
  }
  function hideCase() {
    const el = juan.el; if (!el || !S.openCase) return;
    S.openCase = null; $$('video', el).forEach(v => { v.pause(); try { v.currentTime = 0; } catch (e) {} });
    $('.lightbox')?.remove();
    el.classList.remove('opening'); el.classList.add('closing'); clearTimeout(juan.timer);
    juan.timer = setTimeout(() => {
      el.hidden = true; el.classList.remove('closing'); juan.track.innerHTML = ''; H.classList.remove('locked');
      const t = juan.trigger; juan.trigger = null; if (t && t.focus && D.contains(t)) t.focus({ preventScroll: true });
    }, REDUCE ? 0 : el.classList.contains('sheet') ? 300 : 500);
  }
  function requestClose() {
    if (juan.pushed) { juan.pushed = false; history.back(); } // 后退键与「收卷」走同一条路
    else { history.replaceState(null, '', '#suozuo'); hideCase(); }
  }
  function swapCase(id) {
    const idx = PROJECTS.findIndex(p => p.id === id); if (idx < 0) return;
    history.replaceState(null, '', '#suozuo/' + id); S.openCase = id;
    if (S.stream !== 'all' && !PROJECTS[idx].categories.includes(S.stream)) setStream('all');
    juan.track.classList.add('swap');
    setTimeout(() => { fillCase(idx); juan.track.classList.remove('swap'); $('#juan-title', juan.el)?.focus({ preventScroll: true }); }, REDUCE ? 0 : 230);
  }
  // 从河灯、时间线、印章、物件进入：写入一条历史记录，后退即收卷
  function go(id, trigger, seg) {
    if (!PROJECTS.some(p => p.id === id)) return;
    history.pushState(null, '', '#suozuo/' + id); juan.pushed = true;
    openCase(id, { trigger, seg });
  }
  function lightbox(src, cap, from) {
    const box = D.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', cap || '');
    box.innerHTML = `<button type="button" aria-label="${T.zoomClose}">×</button><img src="${esc(src)}" alt="${esc(cap || '')}" draggable="false">${cap ? `<p>${esc(cap)}</p>` : ''}`;
    box.addEventListener('click', () => { box.remove(); from?.focus({ preventScroll: true }); });
    juan.el.appendChild(box); $('button', box).focus();
  }

  /* ---------- 9 章节跟踪与地址 ---------- */
  let lastY = 0, ticking = false;
  function track() {
    ticking = false;
    const y = window.scrollY, mid = y + window.innerHeight * .45;
    D.body.classList.toggle('scrolled', y > 40);
    if (Math.abs(y - lastY) > 6) { D.body.classList.toggle('nav-hide', y > lastY && y > 240 && !$('.sheet-menu.open')); lastY = y; }
    let k = 0; tops.forEach((t, i) => { if (t <= mid) k = i; });
    const end = D.documentElement.scrollHeight - window.innerHeight;
    if (y >= end - 4 && end > 0) k = CH.length - 1;
    const next = tops[k + 1] ?? (end + window.innerHeight * .45), within = k === CH.length - 1 ? 0 : clamp((mid - tops[k]) / ((next - tops[k]) || 1), 0, 1);
    $('.prog .rail')?.style.setProperty('--p', ((k + within) / (CH.length - 1)).toFixed(4));
    const ch = CH[k];
    if (ch !== S.chapter || !track.done) {
      track.done = true; S.chapter = ch;
      $$('[data-ch]').forEach(a => { const i = CH.indexOf(a.dataset.ch), on = i === k; a.classList.toggle('on', on); a.classList.toggle('past', i < k); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (!S.openCase && track.ready) history.replaceState(null, '', ch === 'xu' ? location.pathname + location.search : '#' + ch);
    }
    aimRiver();
  }
  function route() {
    const m = /^#suozuo\/(.+)$/.exec(location.hash);
    if (m && PROJECTS.some(p => p.id === decodeURIComponent(m[1]))) { const id = decodeURIComponent(m[1]); if (S.openCase !== id) openCase(id); }
    else if (S.openCase) { juan.pushed = false; hideCase(); }
  }

  /* ---------- 10 启动 ---------- */
  function init() {
    setView(S.view);
    initShore(); initLanterns(); initTraces(); initIntro();

    // 滚动到位才浮现
    const rv = $$('.rv, .seals, .ba');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
      rv.forEach(el => io.observe(el));
    } else rv.forEach(el => el.classList.add('in'));

    // 所有指向案例的链接：原地展卷
    D.addEventListener('click', e => {
      const a = e.target.closest?.('a[href^="#suozuo/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); go(decodeURIComponent(a.getAttribute('href').slice(8)), a, a.dataset.seg);
    });
    $$('[data-view-toggle]').forEach(b => b.addEventListener('click', () => { switchView(S.view === 'index' ? 'scroll' : 'index'); closeMenu(); }));
    $$('[data-view-set]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.viewSet)));
    $$('[data-lang-switch]').forEach(a => a.addEventListener('click', () => { a.href = a.getAttribute('href').split('#')[0] + location.hash; }));

    // 手机菜单
    const menu = $('.sheet-menu'), burger = $('.burger');
    const closeMenu = () => { if (!menu?.classList.contains('open')) return; menu.classList.remove('open'); burger?.setAttribute('aria-expanded', 'false'); H.classList.toggle('locked', !!S.openCase); behind(false); burger?.focus({ preventScroll: true }); };
    const behind = v => $$('main, .top, .prog, .foot').forEach(n => { n.inert = v; });
    burger?.addEventListener('click', () => { menu.classList.add('open'); burger.setAttribute('aria-expanded', 'true'); H.classList.add('locked'); behind(true); $('.sm-close', menu)?.focus(); });
    menu?.addEventListener('click', e => { if (e.target.closest('a,button')) closeMenu(); });
    D.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    // 媒体保护（沿用原站行为）
    D.addEventListener('contextmenu', e => { if (e.target.closest?.('img,video')) e.preventDefault(); });
    D.addEventListener('dragstart', e => { if (e.target.closest?.('img,video')) e.preventDefault(); });

    const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
    window.addEventListener('resize', () => layoutSoon(160));
    window.addEventListener('load', () => layoutSoon(0));
    D.fonts?.ready?.then(() => layoutSoon(0));
    if ('ResizeObserver' in window) { let h = 0; new ResizeObserver(es => { const nh = Math.round(es[0].contentRect.height); if (nh !== h) { h = nh; layoutSoon(150); } }).observe($('#main')); }
    window.addEventListener('popstate', route); window.addEventListener('hashchange', route);

    arrange(); layout();
    // 带地址进入：#章名 直接到该章；#suozuo/<id> 到贰章并展卷
    const m = /^#([a-z]+)(?:\/(.+))?$/.exec(location.hash);
    if (m && CH.includes(m[1]) && m[1] !== 'xu') { $('#' + m[1])?.scrollIntoView({ behavior: 'instant' }); river.far = window.scrollY - river.top + window.innerHeight * .72; river.drawn = river.target = lenAtY(river.far); paintRiver(); }
    route(); track.ready = true; track();
  }

  window.__juan = { lanternHTML, caseHTML, riverPoints, pathD, T };
  if (!D.body) return; // 供测试环境只取纯函数
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
