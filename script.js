const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Kilau kaca mengikuti kursor / sentuhan */
document.querySelectorAll('.glass').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* Menu aktif mengikuti bagian yang sedang dilihat */
const links = document.querySelectorAll('.nav a');
const sections = [...links].map((a) => document.querySelector(a.getAttribute('href')));
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach((s) => s && navObserver.observe(s));

/* Tahun di footer */
document.getElementById('year').textContent = new Date().getFullYear();

/* Progress bar scroll */
const bar = document.querySelector('.progress');
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  bar.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Reveal saat scroll (berurutan) */
const revealEls = document.querySelectorAll('.section h2, .section .card');
revealEls.forEach((el) => {
  el.classList.add('reveal');
  const sib = [...el.parentElement.children].filter((c) => c.classList.contains('reveal') || c === el);
  el.style.setProperty('--d', (sib.indexOf(el) % 4) * 90 + 'ms');
});
if (reduce || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('in'));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* Efek ketik bergaya terminal */
const typed = document.getElementById('typed');
if (typed) {
  const words = ['cyber security', 'web development', 'iot systems', 'data analysis'];
  if (reduce) {
    typed.textContent = words[0];
  } else {
    let w = 0, i = 0, deleting = false;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, i);
      let delay = deleting ? 40 : 85;
      if (!deleting && i === word.length) { deleting = true; delay = 1700; }
      else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
      i += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1100);
  }
}

/* Jaringan partikel (tema cyber) */
const cv = document.getElementById('net');
if (cv) {
  const ctx = cv.getContext('2d');
  let W, H, dpr, pts = [];
  const mouse = { x: -999, y: -999 };
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(80, Math.round(W * H / 20000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.2 + .8
    }));
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      if (!reduce) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = 'rgba(110,231,183,.65)';
      ctx.fill();
    }
    for (let a = 0; a < pts.length; a++) {
      for (let b = a + 1; b < pts.length; b++) {
        const dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y, d = Math.hypot(dx, dy);
        if (d < 130) {
          ctx.strokeStyle = 'rgba(95,180,255,' + (1 - d / 130) * .22 + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke();
        }
      }
      const mx = pts[a].x - mouse.x, my = pts[a].y - mouse.y, md = Math.hypot(mx, my);
      if (md < 170) {
        ctx.strokeStyle = 'rgba(110,231,183,' + (1 - md / 170) * .5 + ')';
        ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  frame();
}

/* Efek khusus perangkat dengan mouse */
if (fine && !reduce) {
  /* Cahaya mengikuti kursor */
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);
  let tx = innerWidth / 2, ty = innerHeight / 2, gx = tx, gy = ty;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
  (function follow() {
    gx += (tx - gx) * .12; gy += (ty - gy) * .12;
    glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
    requestAnimationFrame(follow);
  })();

  /* Nama bergeser halus mengikuti mouse */
  const name = document.querySelector('.hero');
  addEventListener('pointermove', (e) => {
    name.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
    name.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
  });

  /* Kartu miring 3D */
  document.querySelectorAll('.project, .tl-item, .skills .card, .about .card').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateX(' + (-py * 5) + 'deg) rotateY(' + (px * 5) + 'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* Tombol magnetik */
  document.querySelectorAll('.btn').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = 'translate(' + x * .22 + 'px,' + (y * .3 - 2) + 'px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* Hitung naik pada angka statistik */
document.querySelectorAll('[data-count]').forEach((el) => {
  const target = +el.dataset.count;
  if (reduce) { el.textContent = target; return; }
  el.textContent = '0';
  const t0 = performance.now() + 1000, dur = 1400;
  (function step(now) {
    const p = Math.min(Math.max((now - t0) / dur, 0), 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(performance.now());
});