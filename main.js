const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

document.getElementById('year').textContent = new Date().getFullYear();

/* ================= Navbar ================= */
const shell = document.querySelector('.nav-shell');
// The navbar stays fixed in place; scrolling only changes its background
function onScroll() {
  shell.classList.toggle('is-scrolled', window.scrollY > 24);
  updateSteps();
}

// Language dropdown
const lang = document.getElementById('lang');
const langBtn = lang.querySelector('.lang__btn');
function setLang(open) {
  lang.classList.toggle('is-open', open);
  langBtn.setAttribute('aria-expanded', String(open));
}
langBtn.addEventListener('click', e => { e.stopPropagation(); setLang(!lang.classList.contains('is-open')); });
document.addEventListener('click', e => { if (!lang.contains(e.target)) setLang(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && lang.classList.contains('is-open')) { setLang(false); langBtn.focus(); } });

// Sliding pill behind the active link (scrollspy)
const links = [...document.querySelectorAll('.nav__links a')];
const pill = document.querySelector('.nav__pill');
function movePill(a) {
  if (!a) { pill.style.opacity = '0'; return; }
  pill.style.opacity = '1';
  pill.style.width = `${a.offsetWidth}px`;
  pill.style.transform = `translateX(${a.offsetLeft}px)`;
}
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const a = links.find(l => l.getAttribute('href') === `#${e.target.id}`);
    links.forEach(l => l.classList.toggle('is-active', l === a));
    movePill(a);
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));
document.querySelector('.hero') && new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { links.forEach(l => l.classList.remove('is-active')); movePill(null); }
}, { rootMargin: '-45% 0px -50% 0px' }).observe(document.querySelector('.hero'));
links.forEach(a => {
  a.addEventListener('mouseenter', () => movePill(a));
  a.addEventListener('mouseleave', () => movePill(links.find(l => l.classList.contains('is-active'))));
});

// Mobile menu
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? burger.dataset.closeLabel : burger.dataset.openLabel);
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) setLang(false);
  if (open) {
    menu.hidden = false;
    void menu.offsetHeight; // commit the closed state so the items animate in
    menu.classList.add('is-open');
  } else {
    menu.classList.remove('is-open');
    menu.hidden = true;
  }
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ================= Clients marquee: duplicate for a seamless loop ================= */
const track = document.querySelector('.marquee__track');
if (track) {
  [...track.children].forEach(li => {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    track.appendChild(c);
  });
}

/* ================= Reveal + line drawing ================= */
const revealables = [...document.querySelectorAll('.reveal, .draw')];
if (!reduceMotion) {
  revealables.forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.92) el.classList.add('is-pending');
    else if (el.classList.contains('draw')) el.classList.add('is-drawn');
  });
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      el.style.transitionDelay = `${Math.max(0, sibs.indexOf(el)) * 80}ms`;
      el.classList.remove('is-pending');
      if (el.classList.contains('draw')) {
        el.getBoundingClientRect(); // commit the hidden state first
        el.classList.add('is-drawn');
      }
      el.querySelectorAll('.draw.is-pending').forEach(d => { d.classList.remove('is-pending'); d.getBoundingClientRect(); d.classList.add('is-drawn'); });
      ro.unobserve(el);
    });
  }, { threshold: 0.15 });
  revealables.forEach(el => el.classList.contains('is-pending') && ro.observe(el));
  // drawings inside a pending card start hidden too
  document.querySelectorAll('.reveal.is-pending .draw').forEach(d => d.classList.add('is-pending'));
}

/* ================= Service card spotlight ================= */
if (canHover) {
  document.querySelectorAll('.svc').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ================= Magnetic buttons ================= */
if (canHover && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transition = 'transform .15s';
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      btn.style.transform = '';
    });
  });
}

/* ================= Process line fills on scroll ================= */
const stepsEl = document.getElementById('steps');
const stepItems = [...document.querySelectorAll('.step')];
function updateSteps() {
  if (!stepsEl) return;
  const r = stepsEl.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = Math.min(Math.max((vh * 0.8 - r.top) / (r.height + vh * 0.25), 0), 1);
  stepsEl.style.setProperty('--p', p.toFixed(3));
  stepItems.forEach((s, i) => s.classList.toggle('is-lit', p >= i / stepItems.length + 0.02 || (reduceMotion && p > 0)));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ================= Form (TODO: Telegram bot / backend) ================= */
const form = document.getElementById('lead-form');
const msg = document.getElementById('form-msg');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.elements.name;
  const phone = form.elements.phone;
  const okName = name.value.trim().length >= 2;
  const okPhone = phone.value.replace(/\D/g, '').length >= 9;
  name.classList.toggle('is-invalid', !okName);
  phone.classList.toggle('is-invalid', !okPhone);
  if (!okName || !okPhone) {
    msg.className = 'form__msg err';
    msg.textContent = form.dataset.msgErr;
    return;
  }
  console.info('Lead (hali hech qayerga yuborilmaydi):', Object.fromEntries(new FormData(form)));
  msg.className = 'form__msg ok';
  msg.textContent = form.dataset.msgOk;
  form.reset();
});

/* ================= 3D neon logo ================= */
// Same centre-lines as the SVG logo (viewBox units, y down)
const LOGO_PATHS = [
  { d: 'M14 136 V72 A58 58 0 0 1 130 72 V136', closed: false, delay: 0 },
  { d: 'M209.5 14 H325.5 A57.5 57.5 0 0 1 325.5 129 H209.5 A57.5 57.5 0 0 1 209.5 14', closed: true, delay: 0.25 },
  { d: 'M14 294 V229 A58 58 0 0 1 130 229 V294', closed: false, delay: 0.5 },
  { d: 'M130 294 V229 A58 58 0 0 1 246 229 V294', closed: false, delay: 0.65 },
  { d: 'M269 168 V230 A57 57 0 0 0 383 230 V168', closed: false, delay: 0.8 },
];

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

async function initHero() {
  const THREE = await import('three');
  const { EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/addons/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');
  const { OutputPass } = await import('three/addons/postprocessing/OutputPass.js');

  const canvas = document.getElementById('hero-canvas');
  const small = window.innerWidth < 900;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8.5);

  const group = new THREE.Group();
  scene.add(group);

  // Sample SVG paths into 3D curves
  const svgNS = 'http://www.w3.org/2000/svg';
  const tmp = document.createElementNS(svgNS, 'svg');
  tmp.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  document.body.appendChild(tmp);
  const S = 0.01, CX = 198.5, CY = 154;
  const mint = new THREE.Color('#0cf2a2');
  const mats = [];

  LOGO_PATHS.forEach((p, idx) => {
    const el = document.createElementNS(svgNS, 'path');
    el.setAttribute('d', p.d);
    tmp.appendChild(el);
    const len = el.getTotalLength();
    const pts = [];
    const n = Math.ceil(len / 3);
    for (let i = 0; i <= (p.closed ? n - 1 : n); i++) {
      const pt = el.getPointAtLength((i / n) * len);
      pts.push(new THREE.Vector3((pt.x - CX) * S, -(pt.y - CY) * S, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts, p.closed, 'catmullrom', 0.0);
    const geo = new THREE.TubeGeometry(curve, n * 2, 0.07, 16, p.closed);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uProg: { value: reduceMotion ? 1.01 : 0 },
        uColor: { value: mint }, uOffset: { value: idx * 0.37 },
      },
      vertexShader: /* glsl */`
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          vUv = uv;
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vV = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform float uProg; uniform vec3 uColor; uniform float uOffset;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          if (vUv.x > uProg) discard;
          vec3 n = normalize(vN);
          float lam = max(dot(n, normalize(vec3(0.3, 0.6, 1.0))), 0.0);
          float fres = pow(1.0 - abs(dot(n, normalize(vV))), 2.0);
          float x = fract(vUv.x - uTime * 0.12 + uOffset);
          float band = exp(-pow((x - 0.5) * 9.0, 2.0));
          float head = exp(-pow((vUv.x - uProg) * 30.0, 2.0)) * step(uProg, 1.0);
          vec3 col = uColor * (0.28 + 0.45 * lam + 0.55 * fres) + uColor * band * 0.9 + vec3(0.8, 1.0, 0.9) * (band * 0.25 + head * 1.5);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    mat.userData.delay = p.delay;
    mats.push(mat);
    group.add(new THREE.Mesh(geo, mat));
  });
  tmp.remove();

  // Floating dust
  const COUNT = small ? 160 : 320;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x0cf2a2, size: 0.025, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  // Bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.35, 0.22);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // keep the whole logo inside the visible (unmasked) middle of the canvas
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fill = 0.72;
    camera.position.z = Math.max((4.3 / 2) / (t * camera.aspect * fill), (3.4 / 2) / (t * fill));
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', e => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  document.documentElement.classList.add('has-3d');

  const start = performance.now() / 1000;
  let visible = true, raf = 0;
  function frame() {
    const now = performance.now() / 1000;
    const t = now - start;
    mats.forEach(m => {
      m.uniforms.uTime.value = t;
      if (!reduceMotion) m.uniforms.uProg.value = Math.min(Math.max((t - 0.3 - m.userData.delay) / 1.5, 0), 1.01);
    });
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const sp = Math.min(window.scrollY / window.innerHeight, 1);
    group.rotation.y = mouse.x * 0.45 + Math.sin(t * 0.4) * 0.12 + sp * 0.8;
    group.rotation.x = mouse.y * 0.3 + Math.cos(t * 0.3) * 0.06;
    group.position.y = Math.sin(t * 0.8) * 0.06 + sp * 0.6;
    dust.rotation.y = t * 0.02 + mouse.x * 0.1;
    dust.position.y = sp * 1.2;
    composer.render();
    if (visible && !reduceMotion) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) frame();
  }).observe(canvas);
  frame();
}

if (webglOK()) initHero().catch(err => console.warn('3D yuklanmadi:', err));
