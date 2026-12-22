// One loop drives everything: the page scrolls, the playhead moves, and each scene reads its own progress.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) document.documentElement.classList.add('m');

// Three flowing colours per scene, and whether the text on them is light.
const SCENES = {
  hero: [['#ffc928', '#ffb31a', '#ff8a3c'], 0, 'Before', '#ffc928'],
  who: [['#c5a8ff', '#b592fb', '#ff9fb8'], 0, 'Me', '#c5a8ff'],
  gym: [['#0f5c5e', '#0a474b', '#b8212f'], 1, 'Firm Fitness', '#ff6a7c'],
  fin: [['#bfe2ff', '#a4d3fb', '#ffe294'], 0, 'Ameer', '#8cc8ff'],
  typ: [['#d3140c', '#b30c0c', '#ee3b12'], 1, 'Aasamalli', '#ff6b4a'],
  god: [['#0d5f44', '#0a4d3a', '#46206a'], 1, 'God’s Plan', '#5cc795'],
  ear: [['#8fd3d4', '#77c5c9', '#f4b183'], 0, 'Earth', '#8fd0d2'],
  do: [['#fff1cf', '#ffe2a6', '#ffc3a0'], 0, 'Skills', '#ffe2a6'],
  lay: [['#3a1434', '#2a0f26', '#7a1f4d'], 1, 'Layers', '#c78fd0'],
  end: [['#ffc928', '#ffb31a', '#ff7f50'], 0, 'Start', '#ffc928'],
};
// ---- who is behind the page (details live in me.js) ---------------------------
const me = typeof ME === 'object' ? ME : { facts: [], links: [] };
$('#name').innerHTML = '<span></span>'; $('#name span').textContent = me.name || 'Your name'; $('#name').setAttribute('aria-label', me.name || 'Your name');
{ const words = (me.name || 'Your name').split(/\s+/); $('#name').replaceChildren(...words.map(w => Object.assign(document.createElement('span'), { textContent: w }))); }
$('#role').textContent = me.role || ''; $('#bio').textContent = me.bio || '';
$('#face').innerHTML = me.photo ? '' : '<svg viewBox="0 0 400 500"><circle cx="200" cy="205" r="82" fill="#c5a8ff"/><path d="M40 500c0-120 70-180 160-180s160 60 160 180z" fill="#c5a8ff"/></svg>';
if (me.photo) $('#face').append(Object.assign(new Image(), { src: me.photo, alt: 'Portrait of ' + me.name }));
for (const [n, label] of me.facts) { const d = document.createElement('div'), t = document.createElement('dt'), l = document.createElement('dd'); t.textContent = t.dataset.n = n; l.textContent = label; d.append(t, l); $('#facts').append(d); }
for (const [t, h] of me.links) $('#links').append(Object.assign(document.createElement('a'), { textContent: t, href: h, target: '_blank', rel: 'noopener' }));
if (me.email) $('#hint').textContent = 'Fill in your answers and send them to ' + me.email;
const talk = me.links.find(([t]) => t === 'LinkedIn');
if (talk) { $('#msg').href = talk[1]; $('#msg').hidden = false; if (!me.email) $('#hint').textContent = 'Fill in your answers and send them to me in a message.'; }

// fan edits wait in <template> tags, so nothing in them loads unless they are switched on
if (me.fanEdits) $$('template.fan').forEach(t => t.replaceWith(t.content));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const ids = Object.keys(SCENES).filter(k => $(`[data-scene=${k}]`)), els = ids.map(k => $(`[data-scene=${k}]`));

// ---- flowing ink background -------------------------------------------------
const ink = $('#ink'), gl = ink.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
let draw = (from, c) => { document.documentElement.style.setProperty('--bg', `rgb(${c[0].map(v => v * 255 | 0)})`); };
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r,m;uniform vec3 p;uniform float t,s,K;uniform vec3 a,b,c,A,B,C;uniform vec2 O;
    float h(vec2 p){p=fract(p*vec2(.3183,.3678)+.1);p+=dot(p,p+19.19);return fract(p.x*p.y*95.4);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float f(vec2 p){return n(p)*.6+n(p*2.03+7.)*.27+n(p*4.1+3.)*.13;}
    void main(){vec2 u=gl_FragCoord.xy/r.y;vec2 d=u-m;u+=d*.10*exp(-dot(d,d)*5.);vec2 o=gl_FragCoord.xy/r.y-p.xy;float R=length(o)+.001,z=(R-p.z*1.5)*6.,w=exp(-z*z)*exp(-p.z*1.7);u+=o/R*w*.16;u.y+=s;
      vec2 q=vec2(f(u*1.5+t*.05),f(u*1.5+vec2(5.2,1.3)-t*.04));float v=f(u*1.2+q*2.1+t*.03);
      float e=smoothstep(.46,.49,v),g=smoothstep(.60,.625,v+q.x*.10);
      g*=.9;float D=distance(gl_FragCoord.xy/r.y,O)+(v-.5)*.5,Z=smoothstep(K-.006,K+.006,D);
      vec3 k=mix(mix(mix(A,B,e),C,g),mix(mix(a,b,e),c,g),Z);k+=.22*exp(-abs(D-K)*26.)*step(D,K)*step(K,2.2);k+=w*.13;k+=(h(gl_FragCoord.xy+fract(t)*60.)-.5)*.025;gl_FragColor=vec4(k,1.);}`));
  gl.linkProgram(p);
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries([...'rmtsabcpABCKO'].map(k => [k, gl.getUniformLocation(p, k)])), css = draw;
    draw = (from, c, t, mx, my, s, u, k, o) => {
      css(from, c); gl.uniform1f(U.K, k); gl.uniform2f(U.O, o[0], o[1]); gl.uniform2f(U.r, ink.width, ink.height); gl.uniform2f(U.m, mx, my); gl.uniform1f(U.t, t); gl.uniform3f(U.p, u[0], u[1], u[2]); gl.uniform1f(U.s, s);
      [...'abc'].forEach((n, i) => { gl.uniform3fv(U[n], from[i]); gl.uniform3fv(U[n.toUpperCase()], c[i]); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
}

// ---- lettering that widens near the pointer ---------------------------------
const waves = $$('.wave').map(h => ({ h, on: false, g: h.id === 'name' ? .35 : 1, L: $$('span', h).flatMap((row, r) => {
  const t = row.textContent; row.setAttribute('aria-hidden', 'true'); row.textContent = '';
  return [...t].map((ch, i) => { const e = document.createElement('i'); e.textContent = ch === ' ' ? '\u00a0' : ch; row.append(e); return { e, i, r, w: 80, k: 0, x: 0, y: 0 }; });
}) }));

// ---- small drawn details ----------------------------------------------------
$('#blocks').innerHTML = '<i></i>'.repeat(6);
$('#bars').innerHTML = '<i></i>'.repeat(22);
$('#globe g').innerHTML = [-150, -100, -50, 0, 50, 100, 150].map(y => { const w = Math.sqrt(196 * 196 - y * y); return `<path d="M${-w} ${y}H${w}"/>`; }).join('') + '<ellipse ry="196"/>'.repeat(6);
const blocks = $$('#blocks i'), bars = $$('#bars i'), mer = $$('#globe ellipse'), route = $('#route'), plane = $('#plane'), len = route ? route.getTotalLength() : 0;
if (route) route.style.strokeDasharray = len;
const layers = $$('.ly'), names = $$('#names li'), deck = $('#deck'), track = $('.track'), gymFig = $('.gym figure'), gymTxt = $('.gym .txt'), gymCuts = $('.cuts'), years = $$('.year>b'), roll = $('#roll'), marks = $$('#roll i').map(e => $$('path', e));
const panels = $$('.panel').map(e => ({ e, fig: $('figure', e), txt: $('.txt', e), id: e.dataset.scene })), PN = panels.length;
document.documentElement.style.setProperty('--n', PN);

// ---- before and after wipe --------------------------------------------------
const src = $('#wipe-src'), cv = $('#wipe'), cx = cv.getContext('2d'), stage = $('#stage'), edge = $('.edge'), range = $('#wipe-in');
const still = new Image(); still.src = 'wipe.jpg';
let wx = .5, wTo = .5, touched = false;
range.addEventListener('input', () => { touched = true; wTo = range.value / 100; });
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = stage.getBoundingClientRect(); touched = true; wTo = clamp((e.clientX - r.left) / r.width); range.value = wTo * 100; });
function wipe() {
  const s = src.readyState > 1 ? src : still.complete && still.naturalWidth ? still : null; if (!s) return;
  const x = Math.round(wx * 540);
  cx.drawImage(s, 540, 0, 540, 960, 0, 0, 540, 960);
  if (x > 0) cx.drawImage(s, 0, 0, x, 960, 0, 0, x, 960);
  edge.style.left = wx * 100 + '%';
}

// ---- videos play only while on screen; one sound at a time ------------------
const vids = $$('main video'), quiet = v => { v.muted = true; const b = v.parentElement.querySelector('.snd'); if (b) b.textContent = 'Play with sound'; };
const io = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: on, intersectionRatio: q }) => {
  if (q >= .3 && !calm) v.play().catch(() => {}); else if (!on) { v.pause(); quiet(v); }
}), { threshold: [0, .3] });
vids.forEach(v => { if (v !== src && !(matchMedia('(min-width:900px) and (hover:hover)').matches && v.closest('#skills'))) io.observe(v); });
new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm) src.play().catch(() => {}); else src.pause(); }).observe(stage);
// start fetching a project's video about one screen before it is reached
const near = new IntersectionObserver(l => l.forEach(({ target, isIntersecting: on }) => {
  if (!on) return; near.unobserve(target); $$('figure video', target).forEach(v => { v.preload = 'auto'; });
}), { rootMargin: '100% 0px' });
if (!navigator.connection?.saveData) for (const e of [$('#gym'), $('#work')]) near.observe(e);
const loud = (v, at) => { vids.forEach(o => o !== v && quiet(o)); v.muted = false; v.currentTime = at; v.play().then(() => { v.parentElement.querySelector('.snd').textContent = 'Mute'; }).catch(() => quiet(v)); };
$$('.snd').forEach(b => b.addEventListener('click', () => { const v = b.parentElement.querySelector('video'); !v.muted && !v.paused ? quiet(v) : loud(v, 0); }));

// ---- jump to a moment in the gym reel ----------------------------------------
const gymV = $('#gym-v'), jumps = $$('#cuts button'), at = jumps.map(b => +b.dataset.at);
jumps.forEach((b, i) => b.addEventListener('click', () => loud(gymV, at[i])));
function showCut() {
  let n = 0; while (n < at.length - 1 && gymV.currentTime >= at[n + 1]) n++;
  const end = at[n + 1] ?? gymV.duration, k = clamp((gymV.currentTime - at[n]) / (end - at[n]) || 0);
  jumps.forEach((b, i) => { i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); b.style.setProperty('--k', i === n ? k : 0); });
}
if (calm) gymV.addEventListener('timeupdate', showCut);

// ---- full-size player ----------------------------------------------------------
const player = $('#player'), pv = $('#pl-v'); let from = null;
$$('figure').forEach(f => {
  const v = $('video', f), name = $('h2', f.parentElement).textContent, b = Object.assign(document.createElement('button'), { className: 'full', type: 'button' });
  b.setAttribute('aria-label', `Watch ${name} full size`); f.append(b);
  b.addEventListener('click', () => {
    from = v; vids.forEach(o => { quiet(o); o.pause(); });
    $('#pl-name').textContent = name; pv.poster = v.poster; pv.src = v.src; pv.currentTime = v.currentTime; pv.muted = !$('.snd', f); player.showModal(); pv.play().catch(() => {});
  });
});
$('#pl-x').addEventListener('click', () => player.close());
player.addEventListener('click', e => { if (e.target === player) player.close(); });
player.addEventListener('close', () => { from.currentTime = pv.currentTime; pv.pause(); pv.removeAttribute('src'); pv.load(); if (!calm) from.play().catch(() => {}); });

// ---- timeline at the bottom -------------------------------------------------
const P0 = ids.indexOf('fin');
const clips = $('#clips'), head = $('#head'), tc = $('#tc');
clips.innerHTML = ids.map(k => `<a href="#" style="background:${SCENES[k][3]}">${SCENES[k][2]}</a>`).join('');
const links = $$('a', clips);
let H = 1, W = 1, wide = true, tops = [], maxY = 1, box = {};
const docTop = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
function measure() {
  H = innerHeight; W = document.documentElement.clientWidth; wide = W >= 900 && !calm; maxY = Math.max(1, document.documentElement.scrollHeight - H);
  const d = Math.min(1, 680 / Math.max(W, H)); ink.width = W * d; ink.height = H * d; if (gl) gl.viewport(0, 0, ink.width, ink.height);
  for (const k of ['who', 'gym', 'work', 'layers', 'do']) { const e = $('#' + k); box[k] = { y: docTop(e), h: e.offsetHeight }; }
  const run = box.work.h - H;
  tops = els.map((e, i) => wide && i >= P0 && i < P0 + PN ? box.work.y + run * (i - P0) / (PN - 1) : docTop(e));
  // colour turns over when the next scene is halfway in
  const cut = tops.map((y, i) => i === 0 ? 0 : wide && i > P0 && i < P0 + PN ? y - run / (PN - 1) / 2 : y - H * .5), end = [...cut.slice(1), maxY];
  box.cut = cut; box.end = end; links.forEach((a, i) => a.style.flex = `${Math.max(1, end[i] - cut[i])} 1 0`);
  box.clip = links.map(a => [a.offsetLeft, a.offsetWidth]);
  waves.forEach(o => { o.top = docTop(o.h); o.bot = o.top + o.h.offsetHeight; });
}
const land = i => i === 0 ? 0 : ids[i] === 'who' && !calm ? box.who.y + (box.who.h - H) * .55 : ids[i] === 'gym' && wide ? box.gym.y + (box.gym.h - H) * .92 : ids[i] === 'lay' && !calm ? box.layers.y + (box.layers.h - H) * .55 : tops[i];

// ---- eased scrolling: wheel input glides, touch and keyboard stay native -----
let goal = null, pos = scrollY;
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('wheel', e => {
  if (player.open || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
  goal = clamp((goal ?? scrollY) + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1), 0, maxY);
}, { passive: false });
const go = y => { y = clamp(y, 0, maxY); if (calm) scrollTo(0, y); else { pos = scrollY; goal = y; } };
for (const t of ['keydown', 'touchstart', 'pointerdown']) addEventListener(t, () => { goal = null; }, { passive: true });
links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); go(land(i)); }));
// keyboard users who tab to a project off to the side get scrolled to it
track.addEventListener('focusin', e => { const i = panels.findIndex(p => p.e.contains(e.target)); if (wide && i >= 0 && e.target.matches(':focus-visible')) go(tops[P0 + i]); });
$('.hero .btn').addEventListener('click', e => { e.preventDefault(); go(tops.at(-1)); });

let mx = .5, my = .5, px = -9999, py = -9999, sx = .5, sy = .5;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; mx = px / W; my = py / H; } }, { passive: true });

const fan = $$('#fan>i'), face = $('#face'), pic = $('#face img'), facts = $$('#facts dt'), hover = matchMedia('(min-width:900px) and (hover:hover)').matches;
const rows = $$('#skills li').map(e => ({ e, v: $('video', e), is: false, k: .6 })), mags = $$('.btn').map(e => ({ e, x: 0, y: 0 }));
let fx = 0, fy = 0;
// colour changes spread out from the playhead, so two scenes never mix into mud
const target = ids.map(k => SCENES[k][0].map(rgb));
let old = 0, cur = 0, spread = 1, spot = [0, 0], vel = 0, lastY = scrollY, ping = [.5, .5, 9];
addEventListener('pointerdown', e => { ping = [e.clientX / H, 1 - e.clientY / H, 0]; }, { passive: true });
let last = performance.now(), born = last, light = null, y = scrollY, slow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000), t = (now - born) / 1000, ease = r => 1 - Math.exp(-dt * r); last = now;
  if (goal !== null) { if (Math.abs(scrollY - pos) > 3) pos = scrollY; pos = mix(pos, goal, ease(7)); if (Math.abs(goal - pos) < .4) { pos = goal; goal = null; } scrollTo(0, pos); } else pos = scrollY;
  y = goal !== null ? pos : mix(y, scrollY, ease(16)); if (Math.abs(y - scrollY) > H) y = scrollY;
  vel = mix(vel, clamp((y - lastY) / H / Math.max(dt, .001), -4, 4), ease(9)); lastY = y; ping[2] += dt;
  sx = mix(sx, mx, ease(4)); sy = mix(sy, my, ease(4));

  let s = 0; while (s < ids.length - 1 && y >= box.cut[s + 1]) s++;
  if (cur !== s && (spread >= 1 || calm)) { old = cur; cur = s; spread = calm ? 1 : 0; const q = head.getBoundingClientRect(); spot = [q.left / H, 1 - q.top / H]; ping = [...spot, 0]; if (calm) light = null; }
  spread = Math.min(1, spread + dt / (cur === s ? .95 : .3));
  if (!calm) draw(target[old], target[cur], t + 40, sx * W / H, 1 - sy, y / H * -.22, ping, spread < 1 ? (1 - Math.pow(1 - spread, 2)) * (W / H * .5 + 1.5) - .3 : 9, spot);
  else if (light === null) draw(target[cur], target[cur], 40, 9, 9, 0, [9, 9, 9], 9, spot);
  if (light === null || (spread > .22 && light !== !!SCENES[ids[cur]][1])) { light = !!SCENES[ids[cur]][1]; document.body.classList.toggle('light', light); }
  links.forEach((a, i) => i === s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));

  const q = clamp(y / maxY); const [cl, cw] = box.clip[s]; head.style.transform = `translateX(${cl - box.clip[0][0] + clamp((y - box.cut[s]) / Math.max(1, box.end[s] - box.cut[s])) * (cw - 4)}px)`;
  const fr = Math.floor(q * 90 * 24), two = n => String(n).padStart(2, '0'), tx = `${two(fr / 1440 | 0)}:${two((fr / 24 | 0) % 60)}:${two(fr % 24)}`; if (tc.textContent !== tx) tc.textContent = tx;

  if (!touched && !calm) wTo = .5 + Math.sin(t * .9 - .6) * .36;
  if (y < H * 1.2) {
    wx = mix(wx, wTo, ease(touched ? 14 : 5)); wipe();
    if (!calm) { const g = smooth(t, .55, 2); stage.style.transform = `perspective(1300px) translateY(${(1 - g) * 70 - y * .12}px) rotateY(${mix(-46, (sx - .5) * 16 - 5, g) - y / H * 26}deg) rotateX(${(.5 - sy) * 10}deg) scale(${mix(.8, 1, g)})`; }
  }
  if (calm) return;

  for (const o of waves) {
    if (o.bot < y - 60 || o.top > y + H + 60) continue;
    if (!o.on && t > .6 && o.top < y + H * .82) { o.on = true; o.t = t; }
    const near = py + y > o.top - 160 && py + y < o.bot + 160, rects = near ? o.L.map(c => c.e.getBoundingClientRect()) : 0;
    o.L.forEach((c, n) => {
      const a = o.on ? clamp((t - o.t - .1 - n * .028) / .9) : 0, land = 1 - Math.pow(1 - a, 4), over = Math.sin(a * Math.PI) * 34 * o.g;
      let w = 80 + Math.min(34, Math.abs(vel) * 16) * o.g + Math.sin(t * 1.3 - c.i * .42 - c.r * 1.1) * 9;
      if (near) { const r = rects[n], d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py) / H; w = mix(w, 80 + 58 * Math.max(o.g, .6), Math.exp(-d * d * 42)); }
      c.w = mix(c.w, w, ease(8));
      c.e.style.fontStretch = (a < 1 ? mix(50, c.w, land) + over : c.w).toFixed(1) + '%';
      c.e.style.transform = a < 1 ? `translateY(${(1 - land) * 105}%) rotate(${(1 - land) * (n % 2 ? 24 : -24)}deg)` : '';
      c.e.style.opacity = a > 0 ? 1 : 0;
    });
  }

  { const b = box.who, p = clamp((y - b.y + H * .7) / (b.h - H * .3)); if (y > b.y - H && y < b.y + b.h) {
    const g = smooth(p, .12, .62), n = smooth(p, .25, .6);
    fan.forEach((e, i) => { const k = 3 - i; e.style.transform = `translateX(${g * k * -5}%) rotate(${g * k * -9 + Math.sin(t * .9 + i) * 1.2 * g}deg) scale(${1 - k * .02})`; });
    face.style.transform = `perspective(1100px) rotateY(${mix(70, (sx - .5) * 20, smooth(p, .02, .45))}deg) rotateX(${(.5 - sy) * 14}deg) rotate(${g * 3}deg)`;
    if (pic) pic.style.transform = `translate(${(sx - .5) * -14}px,${(sy - .5) * -14}px)`;
    facts.forEach(e => { const v = String(Math.round(e.dataset.n * n)); if (e.textContent !== v) e.textContent = v; }); } }

  { const b = box.do; if (hover && y > b.y - H && y < b.y + b.h) {
    let on = null; if (py > 0) for (const r of rows) { const q = r.e.getBoundingClientRect(); if (py >= q.top && py < q.bottom && px > q.left && px < q.right) on = r; }
    fx = mix(fx, px, ease(9)); fy = mix(fy, py, ease(9)); const tilt = clamp((px - fx) / 14, -16, 16);
    for (const r of rows) { const is = r === on; if (is !== r.is) { r.is = is; r.e.classList.toggle('on', is); is ? r.v.play().catch(() => {}) : r.v.pause(); } r.k = mix(r.k, is ? 1 : .6, ease(10)); if (is || r.k > .62) { const w = r.v.offsetWidth, h = r.v.offsetHeight; r.v.style.transform = `translate(${W * .845 - w / 2 + (fx / W - .5) * 50}px,${clamp(fy - h / 2, 10, H - h - 80)}px) rotate(${tilt}deg) scale(${r.k})`; } } } }

  if (hover) for (const m of mags) { const q = m.e.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) continue; const dx = px - (q.left + q.width / 2 - m.x), dy = py - (q.top + q.height / 2 - m.y), near = Math.abs(dx) < q.width / 2 + 50 && Math.abs(dy) < q.height / 2 + 50; m.x = mix(m.x, near ? dx * .28 : 0, ease(8)); m.y = mix(m.y, near ? dy * .28 : 0, ease(8)); m.e.style.translate = `${m.x.toFixed(1)}px ${m.y.toFixed(1)}px`; }

  { const b = box.gym; if (y > b.y - H && y < b.y + b.h) {
    if (!gymV.paused) showCut();
    // the years roll past, each one crossed out, and only the last one stays
    const p = wide ? clamp((y - b.y + H * .35) / (b.h - H * .65)) : clamp((y - b.y + H * .55) / (H * .85)), u = clamp(p / (wide ? .58 : 1)) * 4.001, n = Math.min(4, Math.floor(u)), f = u - n;
    roll.style.transform = `translateY(${-(n + (n < 4 ? smooth(f, .52, 1) : 0))}em)`;
    marks.forEach((m, i) => m.forEach((e, j) => { e.style.strokeDashoffset = 1.02 * (1 - (i < n ? 1 : i > n ? 0 : smooth(f, j * .2, .26 + j * .2))); }));
    if (wide) {
      const g = smooth(p, 0, .34), o = smooth(p, .64, .84), k = smooth(p, .72, .96);
      gymFig.style.transform = `perspective(1500px) translateY(${(1 - g) * 34}vh) rotateX(${(1 - g) * 48}deg) rotateY(${(sx - .5) * 9 * g}deg) rotateZ(${(1 - g) * -6}deg) scale(${mix(.62, 1, g)})`;
      years.forEach((e, i) => { e.style.transform = `translateX(${(i ? 1 : -1) * (o * 60 + (1 - g) * -4)}vw)`; });
      [gymTxt, gymCuts].forEach((e, i) => { e.style.transform = `translateX(${(i ? 1 : -1) * (1 - k) * 90}px)`; e.style.opacity = k; e.style.visibility = k > .02 ? '' : 'hidden'; });
    } else if (gymFig.style.transform) { [gymFig, gymTxt, gymCuts, ...years].forEach(e => { e.style.transform = e.style.opacity = e.style.visibility = ''; }); } } }

  { const b = box.work; let at = 0;
    if (wide) { const u = clamp((y - b.y) / (b.h - H)) * (PN - 1), i = Math.min(PN - 2, Math.floor(u)); at = i + smooth(u - i, .16, .84); track.style.transform = `translate3d(${-at * 100}vw,0,0)`; }
    if (y > b.y - H && y < b.y + b.h) panels.forEach(({ fig, txt, id }, i) => {
      const lead = (y - b.y) / H, d = wide ? i - at + (i === 0 && lead < 0 ? -lead * .5 : 0) : (docTops[i] - y) / H; if (Math.abs(d) > 1.1) return;
      const c = clamp(.5 - d / 2);           // 0 entering, .5 centred, 1 leaving
      if (wide) { fig.style.transform = `perspective(1500px) translate3d(${d * 26}vw,0,0) rotateY(${d * -42 + (sx - .5) * 7}deg) rotateZ(${d * 5}deg) skewX(${vel * -3.2}deg) scale(${1 - Math.abs(d) * .16})`; txt.style.transform = `translate3d(${d * 52}vw,0,0)`; }
      else fig.style.transform = `perspective(1000px) translateY(${d * 34}px) rotateX(${clamp(d, -1, 1) * 16}deg)`;
      if (id === 'fin') { let done = 0; blocks.forEach((k, n) => { const z = smooth(c, .18 + n * .035, .3 + n * .035); if (z > .5) done++; k.style.transform = `scale(${z},${z * (1 + Math.sin(z * Math.PI) * .7)})`; }); $('#pct').textContent = done + (done === 1 ? ' month' : ' months'); }
      if (id === 'typ') { const v = Math.sin(t * .8) * 8; $('#st1').style.transform = `scaleX(${clamp(mix(.4, 1, c) + v * .006, .4, 1)})`; $('#st2').style.transform = `translateX(${d * -12}vw) scaleX(${clamp(mix(1, .4, c) - v * .006, .4, 1)})`; }
      if (id === 'god') { const g = clamp(smooth(c, .04, .62) * .9 + Math.sin(t) * .008 + .01), P = route.getPointAtLength(g * len), Q = route.getPointAtLength(Math.min(len, g * len + 6)); route.style.strokeDashoffset = len * (1 - g); plane.setAttribute('transform', `translate(${P.x} ${P.y}) rotate(${Math.atan2(Q.y - P.y, Q.x - P.x) * 57.3 + Math.sin(t * 2) * 3}) scale(2.1)`); }
      if (id === 'ear') { const v = smooth(c, .08, .48); $('#km').textContent = Math.round(v * 40075).toLocaleString('en') + ' km'; mer.forEach((m, n) => m.setAttribute('rx', Math.abs(Math.cos(n * Math.PI / 6 + t * .16 + c * 2.4)) * 196)); }
    }); }

  { const b = box.layers, p = clamp((y - b.y) / (b.h - H)); if (y > b.y - H && y < b.y + b.h) {
    const g = smooth(p, .04, .55) * (1 - smooth(p, .8, 1)), gap = (wide ? .15 : .1) * H;
    deck.style.transform = `translateX(${g * (W < 900 ? 16 : -6)}%) rotateX(${g * 14 + (.5 - sy) * 8}deg) rotateY(${g * -46 + (sx - .5) * 12}deg) scale(${mix(1.08, .86, g)})`;
    layers.forEach((e, i) => { const k = smooth(p, .04 + i * .07, .28 + i * .07) * (1 - smooth(p, .8, 1)); e.style.transform = `translateZ(${(i - 2) * gap * k + i}px)`; e.style.opacity = i === 1 ? .15 + .85 * smooth(p, .1, .3) : i > 1 ? smooth(p, .02 + i * .07, .14 + i * .07) : 1; });
    names.forEach((e, i) => { const k = smooth(p, .02 + i * .07, .18 + i * .07); e.style.opacity = .25 + k * .75; e.style.transform = `translateX(${(1 - k) * 36}px)`; });
    bars.forEach((e, i) => e.style.transform = `scaleY(${.16 + .84 * Math.abs(Math.sin(t * 3.1 + i * 1.7) * Math.sin(t * 1.3 + i * .6))})`); } }

  // on slow devices, draw the background at half the detail
  if (t > 2) { slow = dt > .03 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && ink.width > 300) { slow = 0; ink.width = ink.width * .6; ink.height = ink.height * .6; if (gl) gl.viewport(0, 0, ink.width, ink.height); } }
}
let docTops = [];
const remeasure = () => { measure(); docTops = panels.map(p => docTop(p.e)); };
remeasure(); new ResizeObserver(remeasure).observe(document.body); addEventListener('resize', remeasure);

// ---- opening: full-height colour bars shrink into the timeline ----------------
const wait = ms => new Promise(r => setTimeout(r, ms));
Promise.race([document.fonts?.ready ?? 0, wait(1500)]).then(() => {
  remeasure(); const root = document.documentElement;
  if (!calm && scrollY < H * .5 && !document.hidden) {
    const cover = document.createElement('div'), n = ids.length; cover.className = 'intro'; cover.setAttribute('aria-hidden', 'true'); document.body.append(cover);
    const jobs = ids.map((k, i) => {
      const bar = document.createElement('i'), q = links[i].getBoundingClientRect(); bar.style.background = SCENES[k][3]; cover.append(bar);
      const px = v => v + 'px', a = { left: px(W * i / n - 1), top: '0px', width: px(W / n + 2), height: px(H), borderRadius: '0px' };
      return bar.animate([a, { left: px(q.left), top: px(q.top), width: px(q.width), height: px(q.height), borderRadius: '9px' }], { duration: 950, delay: 180 + Math.abs(i - (n - 1) / 2) * 55, easing: 'cubic-bezier(.76,0,.14,1)', fill: 'both' }).finished;
    });
    Promise.race([Promise.all(jobs), wait(2600)]).then(() => cover.remove());
  }
  root.classList.remove('wait'); born = last = performance.now(); requestAnimationFrame(frame);
});

const b = $('#copy'), brief = $('#brief');
b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(brief.textContent); b.textContent = 'Questions copied'; }
  catch { getSelection().selectAllChildren(brief); b.textContent = 'Selected, now press copy'; }
  setTimeout(() => b.textContent = 'Copy the questions', 2500);
});
}
