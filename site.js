// Interactive background: a turning globe with trade routes. Scroll turns it, the pointer tilts it and lights up land.
(() => {
  const canvas = document.getElementById('bg'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BG = [18, 41, 26], TAU = Math.PI * 2;
  let w, h, dpr, mx = null, my = null, px = 0, py = 0, sc = null, last = 0, raf = 0, time = 0;
  const mix = (c, a) => `rgb(${c.map((v, i) => Math.round(BG[i] + (v - BG[i]) * a))})`;
  const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
  const disc = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); };
  function halo(x, y, r0, r1, a) {
    const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    g.addColorStop(0, `rgba(245,189,74,${a})`); g.addColorStop(1, 'rgba(245,189,74,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  // Trade routes: a turning globe with goods moving along sea and air lanes
  const globe = (() => {
    const RAD = Math.PI / 180, vec = (lat, lon) => { const c = Math.cos(lat * RAD); return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]; };
    let n = 0;
    const land = [40,3,5,5,3,1,4,3,5,5,3,3,2,5,3,8,5,8,5,1,7,4,4,1,1,8,3,1,3,4,5,8,1,1,7,1,3,1,4,3,1,12,1,1,7,4,1,4,1,2,1,1,4,3,1,2,1,1,3,1,3,1,1,1,3,3,4,1,3,1,1,1,2,3,1,1,3,4,1,1,1,1,2,1,2,1,3,1,1,2,1,1,1,2,2,1,1,1,1,2,1,1,2,1,1,1,1,2,1,2,1,1,1,1,1,1,2,2,1,2,1,1,1,2,1,2,1,3,1,1,1,1,1,1,1,2,1,2,1,1,1,2,2,3,1,1,1,2,1,2,1,1,2,1,1,2,2,1,1,1,1,1,1,2,1,2,2,3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,3,1,1,1,2,1,2,1,1,3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,3,1,2,2,1,2,1,1,1,1,1,1,1,1,2,1,2,1,1,1,2,1,2,2,3,1,1,1,2,1,2,1,1,1,1,1,1,2,2,3,1,1,1,2,1,2,2,3,1,1,1,1,1,1,2,1,1,1,2,1,2,2,3,1,4,1,2,1,1,3,1,1,1,2,1,2,1,2,2,1,2,2,3,1,1,1,1,1,1,2,1,1,3,1,2,2,3,1,4,3,1,1,3,1,3,1,1,2,1,1,3,3,2,3,1,4,3,1,1,3,1,4,3,1,1,3,3,2,3,1,1,2,1,1,2,1,1,3,3,2,3,1,2,1,1,3,1,1,3,1,4,3,1,1,3,2,1,1,1,3,1,1,2,1,3,1,1,3,5,3,1,1,1,1,1,3,1,1,3,1,3,1,3,1,1,3,2,2,1,3,1,2,1,1,3,1,1,3,4,1,3,1,1,2,1,2,1,1,1,3,1,3,1,3,1,1,3,3,1,1,3,1,1,1,1,1,3,1,1,3,1,1,2,1,3,1,1,2,1,2,1,1,1,3,1,1,2,1,3,1,1,3,3,2,3,1,1,2,1,2,1,1,1,3,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,1,1,1,3,1,1,3,2,2,1,3,1,1,3,3,1,1,3,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,2,1,3,1,1,3,1,1,2,1,3,1,1,3,3,1,1,3,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,3,3,1,1,3,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,3,3,1,1,3,2,2,1,3,1,1,2,1,2,1,1,1,3,1,1,2,1,3,1,1,3,2,2,1,3,1,1,3,3,1,1,3,2,2,1,3,1,1,2,1,2,1,1,1,3,1,1,2,1,3,1,1,3,2,2,1,3,1,1,3,3,1,1,3,1,1,2,1,3,1,1,3,2,2,1,3,1,1,3,3,1,1,3,2,2,1,3,1,1,3,3,1,4,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,3,3,1,1,3,4,1,3,1,4,2,2,1,3,1,1,2,1,3,1,1,3,2,1,1,1,3,1,1,3,3,1,4,1,4,3,1,4,2,2,1,3,1,1,3,3,1,1,3,2,2,1,3,1,4,2,2,4,1,1,3,3,1,4,3,1,1,3,1,1,3,2,2,1,3,1,1,2,1,3,1,1,3,2,2,4,1,1,3,3,1,4,4,1,3,1,1,3,2,2,1,3,1,1,3,3,1,1,3,3,1,1,3,1,4,2,2,1,3,5,3,1,1,3,2,2,4,1,4,3,1,1,3,4,1,3,1,1,3,2,2,1,3,1,4,4,1,3,4,1,3,1,1,3,3,1,1,3,5,3,1,1,3,2,2,4,1,4,4,1,3,4,1,3,1,4,2,2,1,3,2,3,3,1,1,3,4,4,1,4,4,1,3,4,1,3,1,1,3,2,2,1,3,1,4,3,1,1,3,2,2,1,3,1,4,3,1,1,3,5,3,1,4,3,1,1,3,1,4,4,1,3,2,2,1,3,1,4,4,1,3,5,3,1,1,3,2,1,1,1,3,1,4,3,1,1,3,2,3,3,1,4,2,1,1,1,3,1,4,4,1,3,2,2,1,3,1,4,4,1,3,5,3,1,4,2,2,1,3,1,4,4,1,3,2,3,3,1,4,2,1,1,1,3,5,3,1,1,3,2,2,1,3,1,4,4,1,3,2,3,3,1,4,2,2,1,3,5,4,1,3,2,3,3,1,4,2,1,1,1,3,2,3,3,1,4,2,2,1,3,1,1,3,4,1,3,2,3,3,1,4,2,2,1,3,2,3,3,1,1,3,2,3,3,2,3,2,2,1,3,2,3,3,1,1,3,2,3,3,2,3,4,1,3,2,3,3,1,1,3,2,2,1,3,2,3,3,1,1,3,2,2,1,3,2,3,4,1,3,2,3,3,1,1,3,2,6,2,3,4,1,3,2,3,3,2,3,2,3,3,2,3,3,1,1,3,2,3,3,2,3,2,2,1,3,2,3,3,1,1,3,2,3,3,2,3,4,4,2,2,1,3,1,1,3,2,3,3,2,3,3,1,1,3,2,6,2,3,4,1,3,2,3,3,2,3,2,3,3,2,3,3,1,1,3,2,6,2,3,2,3,3,2,3,3,1,1,3,2,3,3,2,3,3,1,4,2,6,2,3,2,3,3,2,6,1,1,3,2,6,2,3,2,2,1,3,2,2,4,1,1,3,2,3,3,2,7,1,3,2,3,3,2,3,2,3,3,2,6,2,3,2,3,3,2,3,2,2,4,2,3,3,2,3,2,3,3,2,7,1,3,2,3,3,2,3,2,3,3,2,8,3,2,3,3,2,5,2,1,3,2,3,5,3,2,3,3,2,8,3,2,3,3,2,3,2,2,6,8,3,2,3,3,2,7,1,3,2,3,5,3,2,3,3,2,2,6,3,2,2,1,3,2,5,2,1,5,3,3,2,3,2,3,3,2,2,6,5,3,3,2,5,2,6,8,3,2,2,1,3,2,2,5,1,5,3,5,3,2,2,1,3,2,8,3,2,3,3,2,5,2,1,5,8,3,2,2,1,3,2,8,5,3,3,2,3,2,2,6,8,3,2,2,1,3,2,5,1,2,5,8,3,2,2,1,5,8,5,2,1,3,2,5,3,5,8,3,2,2,1,3,2,8,5,6,2,3,2,8,8,5,2,4,2,5,3,5,8,3,2,3,5,8,5,2,4,2,5,3,5,8,5,8,5,1,2,5,6,2,3,2,3,5,8,5,2,4,2,5,3,5,8,3,2,6,2,8,5,6,2,5,3,5,8,5,8,8,5,8,3,2,8,2,6,5,2,4,2,5,3,5,8,5,3,5,2,6,5,8,2,3,3,5,2,6,5,3,5,2,4,2,5,2,6,3,2,3,5,2,6,5,8,2,3,1,2,5,2,6,3,2,3,5,2,6,5,2,6,2,3,3,5,2,6,5,8,2,6,5,8,5,3,5,2,6,5,8,2,3,3,5,2,6,5,8,2,6,5,8,2,3,3,5,2,4,2,5,8,2,6,5,2,6,2,3,3,3,2,2,6,13,2,6,5,2,4,2,2,9,2,2,6,13,2,6,3,2,2,6,2,11,2,6,7,4,2,2,9,2,2,6,13,2,6,5,2,4,2,2,11,2,6,7,4,2,2,9,2,2,6,13,2,6,5,2,4,2,2,11,2,6,11,2,2,11,2,6,2,11,2,6,7,4,2,2,9,2,2,6,13,2,11,2,4,2,2,11,2,6,7,4,2,2,4,7,2,6,2,11,2,11,2,4,2,2,9,2,2,6,2,5,6,2,11,2,6,2,4,5,2,2,6,2,5,4,2,2,4,7,2,4,2,2,4,7,2,8,5,4,2,2,4,5,2,2,6,2,4,1,6,2,8,3,2,6,2,4,7,2,8,5,6,2,11,2,6,2,4,1,6,2,8,5,6,2,11,2,8,4,1,6,2,8,3,2,6,2,4,5,2,2,8,4,1,6,2,8,3,2,6,2,4,5,2,2,8,5,6,2,11,2,8,4,1,4,2,2,8,3,2,6,2,4,7,1,1,8,4,1,6,2,11,2,6,2,11,2,8,3,2,6,2,11,2,8,5,6,2,11,2,6,2,11,2,8,5,6,2,11,2,6,2,5,6,2,4,4,3,2,6,2,11,2,8,5,6,2,11,2,6,2,4,7,2,8,5,6,2,11,2,8,5,6,2,4,7,2,6,2,11,2,8,5,6,2,11,2,6,2,11,2,4,7,2,6,2,11,2,4,4,5,6,1,1,4,2,5,2,6,2,4,7,2,4,4,3,2,6,2,11,2,4,4,4,7,2,4,2,5,2,6,2,11,2,4,4,11,2,4,7,2,4,4,4,7,2,4,2,5,8,2,4,7,2,4,4,11,2,4,2,5,2,8,4,7,2,4,4,11,2,4,7,2,4,4,4,7,2,4,2,5,8,2,4,7,2,4,4,4,7,2,4,7,2,4,4,4,7,2,4,2,11,2,2,4,7,2,4,4,4,7,1,1,4,7,2,4,4,4,7,2,4,2,2,4,5,2,2,4,7,2,4,4,4,7,2,4,2,11,2,2,4,7,2,4,8,5,2,2,4,7,2,4,4,4,7,2,4,2,6,5,2,2,4,7,2,4,8,7,2,4,7,1,1,4,4,4,7,2,4,8,5,2,2,4,7,2,4,8,7,2,4,8,5,4,4,7,2,4,8,7,2,4,7,2,4,4,4,7,2,4,8,5,2,2,4,7,2,4,8,7,2,4,8,1,4,4,4,7,2,4,8,7,2,4,7,2,4,8,7,2,4,8,5,4,4,7,2,4,8,7,2,4,8,1,4,8,7,2,4,8,5,4,4,7,2,4,8,7,2,12,1,4,8,7,2,12,9,13,4,8,7,2,12,5,15,2,12,9,13,12,9,12,22,12,9,13,21,12,22,12,9,12,22,7,5,9,13,21,34,7,27,21,34,7,26,22,34,33,22,41,14,34,41,48,55,34,55,89].map(d => { n += d; return [...vec(Math.asin(1 - 2 * (n + .5) / 8600) / RAD, (n * 137.50776405) % 360 - 180), 0]; });
    const PORTS = [[22.8, 69.7], [29.7, -95], [51.9, 4.3], [1.3, 103.8], [31.2, 121.8], [-24, -46.3], [-29.9, 31], [25, 55.1], [33.7, -118.2], [-33.9, 151.2], [40.6, -74], [6.4, 3.4]].map(p => vec(...p));
    const LANES = [[0, 1], [0, 2], [0, 3], [3, 4], [4, 8], [5, 2], [6, 0], [7, 2], [1, 5], [9, 3], [10, 2], [11, 10], [7, 6], [5, 11], [4, 9]].map(([a, b], i) => {
      const A = PORTS[a], B = PORTS[b], g = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), pts = [];
      for (let k = 0; k <= 44; k++) {
        const t = k / 44, u = Math.sin((1 - t) * g) / Math.sin(g), v = Math.sin(t * g) / Math.sin(g), up = 1 + Math.sin(Math.PI * t) * g * .1;
        pts.push([0, 1, 2].map(j => (A[j] * u + B[j] * v) * up));
      }
      return { pts, o: i * .37, rate: .1 + (i % 4) * .02 };
    });
    let spin = 0;
    return {
      draw(dt) {
        const R = Math.max(w * .5, h * .42), cx = w / 2 - px * 14, cy = h * (.5 - .2 * sc) + R;
        if (!still) spin += dt * 2.2;
        const lon = (75 - 185 * sc + Math.sin(spin * .05) * 14 + px * 9) * RAD, lat = (-14 + py * 5) * RAD;
        const cl = Math.cos(lon), sl = Math.sin(lon), ct = Math.cos(lat), st = Math.sin(lat);
        const turn = p => { const x = p[0] * cl - p[2] * sl, z = p[0] * sl + p[2] * cl; return [cx + x * R, cy - (p[1] * ct - z * st) * R, p[1] * st + z * ct]; };
        // light along the horizon, brightest where the sun is coming up
        const sun = cx + (sc - .5) * R * 1.1, sunY = cy - Math.sqrt(Math.max(0, R * R - (sun - cx) ** 2));
        halo(sun, sunY, 4, R * .75, .3);
        const body = ctx.createRadialGradient(cx, cy, R * .55, cx, cy, R);
        body.addColorStop(0, mix([23, 61, 34], .7)); body.addColorStop(1, mix([36, 83, 44], 1));
        ctx.fillStyle = body; disc(cx, cy, R);
        ctx.strokeStyle = 'rgba(181,212,106,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        const r = Math.max(1.2, R * .0036);
        for (const p of land) {
          let [x, y, z] = turn(p);
          if (z < .02 || y > h + 5) continue;
          const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) || 1, near = mx !== null && d < 120 ? 1 - d / 120 : 0;
          p[3] += (near - p[3]) * ease(dt, 6);
          if (p[3] > .01 && mx !== null) { x += dx / d * p[3] * 9; y += dy / d * p[3] * 9; }
          ctx.fillStyle = p[3] > .05 ? `rgba(245,189,74,${.4 + p[3] * .5})` : `rgba(141,184,74,${.2 + z * .4})`;
          disc(x, y, r * (1 + p[3] * .9));
        }
        for (const L of LANES) {
          const q = L.pts.map(turn), seen = p => p[2] > 0 || Math.hypot(p[0] - cx, p[1] - cy) > R;
          ctx.strokeStyle = 'rgba(245,189,74,.36)'; ctx.lineWidth = 1.4; ctx.beginPath();
          for (let k = 1; k < q.length; k++) if (seen(q[k]) && seen(q[k - 1])) { ctx.moveTo(q[k - 1][0], q[k - 1][1]); ctx.lineTo(q[k][0], q[k][1]); }
          ctx.stroke();
          const pos = (time * L.rate + L.o) % 1 * 44;
          for (let b = 0; b < 7; b++) {
            const f = pos - b * .55; if (f < 0) break;
            const i = Math.min(43, Math.floor(f)), t = f - i, A = q[i], B = q[i + 1];
            if (seen(A) && seen(B)) { ctx.fillStyle = `rgba(255,243,207,${.8 - b * .11})`; disc(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 3.2 - b * .35); }
          }
        }
        PORTS.forEach((p, i) => {
          const [x, y, z] = turn(p); if (z < .02) return;
          const beat = (time * .5 + i * .23) % 1;
          ctx.strokeStyle = `rgba(245,189,74,${(1 - beat) * .5})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, y, 3 + beat * 13, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#f5bd4a'; disc(x, y, 3);
        });
      }
    };
  })();

  function size() {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
  }
  function frame(now) {
    const dt = Math.min(.04, Math.max(.001, (now - last) / 1000 || .016)); last = now; time += still ? 0 : dt;
    const max = document.documentElement.scrollHeight - innerHeight, goal = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (sc === null || still) sc = goal;
    sc += (goal - sc) * ease(dt, 6);
    px += ((mx === null ? 0 : mx / w - .5) * 2 - px) * ease(dt, 3);
    py += ((my === null ? 0 : my / h - .5) * 2 - py) * ease(dt, 3);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    globe.draw(dt);
    raf = still ? 0 : requestAnimationFrame(frame);
  }

  size();
  addEventListener('resize', () => { size(); if (still) frame(0); });
  if (!still) {
    const move = e => { mx = e.clientX; my = e.clientY; }, gone = () => { mx = my = null; };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', move, { passive: true });
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') gone(); });
    addEventListener('pointercancel', gone);
    document.documentElement.addEventListener('pointerleave', gone);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
  }
  frame(performance.now());
})();

// Contact form: opens a filled-in email in the visitor's own mail app
(() => {
  const $ = id => document.getElementById(id), form = $('inquiry');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    const body = `Name: ${v('name')}\nCompany: ${v('company')}\nEmail: ${v('email')}\nProduct: ${v('product')}\n\n${v('msg')}`;
    $('status').textContent = 'Send the draft from your email app. If none opened, email info@viints.com.';
    location.href = `mailto:info@viints.com?subject=${encodeURIComponent('Inquiry: ' + v('product'))}&body=${encodeURIComponent(body)}`;
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('info@viints.com'); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Select the address to copy'; }
    setTimeout(() => { $('copy').textContent = 'Copy'; }, 2500);
  });
})();
