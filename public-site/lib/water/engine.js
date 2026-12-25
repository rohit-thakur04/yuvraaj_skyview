import { vertex, fragment } from './shader';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Draws photographs on a canvas and lets only the water in them move. `at` is a position in the row of
// pictures: 0 is the first, 1 the second, and anything between is the tide on its way from one to the other.
export function createWater(canvas, { at = 0, sea = false, zoom: near = 1, onReady, onFail } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: sea, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) { onFail?.(); return null; }

  const small = Math.min(window.innerWidth, window.innerHeight) < 700, ext = gl.getExtension('KHR_parallel_shader_compile');
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram(), head = `#version 300 es\n#define WAVES ${small ? 7 : 9}\n${sea ? '#define SEA\n' : ''}`;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fragment.replace('#version 300 es\n', head)));
  gl.linkProgram(prog);

  const U = {}, shots = [], ripples = Array.from({ length: 6 }, () => [0, 0, 0, 0]);
  const blank = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  let linked = false, dead = false, asleep = false, visible = true, ready = false, raf = 0, last = 0, clock = 0, slow = 0, seen = 0, nextRipple = 0;
  let now = at, goal = at, drift = 0, driftGoal = 0, settle = 0, glow = 0, eye = [0, 0], look = [0, 0], box = { w: 1, h: 1 };
  let scale = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);

  function texture() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  async function load(url, mip) {
    const res = await fetch(url); if (!res.ok) throw new Error(`${res.status} ${url}`);
    const bmp = await createImageBitmap(await res.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    if (dead) { bmp.close(); return null; }
    const t = texture(), w = bmp.width; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); bmp.close();
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    return { t, w };
  }

  function resize() {
    const r = canvas.getBoundingClientRect(), w = canvas.clientWidth || r.width, h = canvas.clientHeight || r.height; if (!w || !h) return;
    box = { w, h }; const k = Math.min(scale, Math.max(0.7, Math.sqrt(1.5e6 / (w * h)))); // large screens get no more than 1.5 million pixels a frame
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
  }

  // The same crop as CSS object-fit: cover with an object-position, plus a slow pull back and a slight shift with the pointer
  function fit(s, i) {
    const zoom = 1 + (near - 1) * clamp(1 - (drift - i) * 0.75, 0.25, 2) + settle * 0.09, k = Math.max(box.w / s.w, box.h / s.h) * zoom, iw = s.w * k, ih = s.h * k;
    const left = (box.w - iw) * clamp(s.focus[0] + look[0] * 0.5 * Math.min(1, box.w * 0.012 / Math.max(iw - box.w, 1)), 0, 1), top = (box.h - ih) * clamp(s.focus[1] + look[1] * 0.5 * Math.min(1, box.h * 0.012 / Math.max(ih - box.h, 1)), 0, 1);
    return [-left / iw, -top / ih, box.w / iw, box.h / ih];
  }

  // The two pictures to show. One that has not arrived yet never leaves a hole: the nearest finished one stands in.
  function pair() {
    const i = Math.min(Math.floor(now), Math.max(0, shots.length - 2)), a = shots[i], b = shots[i + 1], m = clamp(now - i, 0, 1);
    if (a?.pic && b?.pic) return [i, i + 1, m];
    const only = a?.pic ? i : b?.pic ? i + 1 : shots.findIndex((s) => s?.pic); return only < 0 ? null : [only, only, 0];
  }

  function draw(dt) {
    clock += dt; const ease = (k) => 1 - Math.exp(-dt * k);
    now += (goal - now) * ease(7); if (Math.abs(goal - now) < 0.0004) now = goal;
    drift += (driftGoal - drift) * ease(5); settle *= 1 - ease(1.7); look[0] += (eye[0] - look[0]) * ease(2.4); look[1] += (eye[1] - look[1]) * ease(2.4);
    for (const r of ripples) if (r[3] > 0) { r[2] += dt; if (r[2] > 4.5) r[3] = 0; }
    const P = pair(); if (!P) return;
    const [ia, ib, m] = P, a = shots[ia], b = shots[ib], fa = fit(a, ia), fb = ia === ib ? fa : fit(b, ib);
    const bind = (i, name, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U[name], i); };
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(prog);
    bind(0, 'uA', a.pic); bind(1, 'uB', b.pic); bind(2, 'uWetA', a.wet || blank); bind(3, 'uWetB', b.wet || blank);
    gl.uniform1f(U.uTime, clock); gl.uniform1f(U.uMix, m); gl.uniform1f(U.uAspect, box.w / box.h); gl.uniform1f(U.uGlow, glow);
    gl.uniform4fv(U.uFitA, fa); gl.uniform4fv(U.uFitB, fb);
    for (const [n, s] of [['uSetA', a], ['uSetB', b]]) gl.uniform4f(U[n], s.far ?? 0, s.power ?? 1, s.wet ? 1 : 0, s.w / s.h);
    const lod = (s, f) => Math.max(0, Math.log2(s.px * f[2] / canvas.width)); gl.uniform2f(U.uLod, lod(a, fa), lod(b, fb));
    gl.uniform3fv(U.uGainA, a.gain); gl.uniform3fv(U.uGainB, b.gain); gl.uniform3fv(U.uLiftA, a.lift); gl.uniform3fv(U.uLiftB, b.lift);
    gl.uniform4fv(U.uRip, ripples.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!ready) { ready = true; onReady?.(); }
  }

  function setup() {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Water shader:', gl.getProgramInfoLog(prog) || gl.getError()); dead = true; onFail?.(); return; }
    linked = true; const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(prog, i).name.replace('[0]', ''); U[name] = gl.getUniformLocation(prog, name); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  const built = () => { if (!linked && !dead && (!ext || gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR))) setup(); return linked; };

  function tick(t) {
    raf = 0; if (dead || asleep) return; if (visible && !document.hidden) raf = requestAnimationFrame(tick); else { last = 0; return; }
    if (!built()) { last = t; return; }
    const gap = last ? t - last : 16; last = t; draw(Math.min(gap, 60) / 1000);
    // if the graphics chip cannot keep up, draw fewer pixels rather than fewer frames
    if (ready && gap < 200) { seen++; if (gap > 25) slow++; if (seen >= 40) { if (slow > 10 && scale > 0.7) { scale = Math.max(0.7, Math.min(scale, canvas.width / box.w) * 0.82); resize(); } seen = slow = 0; } }
  }
  const wake = () => { if (!raf && !dead && !asleep) { last = 0; raf = requestAnimationFrame(tick); } };
  const still = () => { if (dead) return; if (!built()) { setTimeout(still, 60); return; } now = goal; drift = driftGoal; settle = 0; draw(0); };

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(canvas);
  const ro = new ResizeObserver(() => { resize(); if (asleep) still(); }); ro.observe(canvas);
  const onVis = () => { if (!document.hidden) wake(); }; document.addEventListener('visibilitychange', onVis);
  const onLost = (e) => { e.preventDefault(); dead = true; onFail?.(); }; canvas.addEventListener('webglcontextlost', onLost);
  resize(); wake();

  return {
    async put(i, src, water, meta) {
      const [pic, wet] = await Promise.all([load(src, true), water ? load(water).catch(() => null) : null]); if (dead || !pic) return;
      const old = shots[i]; shots[i] = { gain: [1, 1, 1], lift: [0, 0, 0], ...old, ...meta, pic: pic.t, px: pic.w, wet: wet?.t };
      if (old) [old.pic, old.wet].forEach((t) => t && gl.deleteTexture(t));
      if (asleep) still();
    },
    set(to, how = {}) { goal = to; if (how.drift !== undefined) driftGoal = how.drift; if (how.jump) { now = goal; drift = driftGoal; } if (asleep) still(); },
    tint(i, gain, lift) { shots[i] = { ...shots[i], gain, lift }; if (asleep) still(); },
    glow(v) { glow = v; },
    arrive() { settle = 1; },
    look(x, y) { eye = [x, y]; },
    // a ripple where someone touches the water; x and y are fractions of the canvas
    touch(x, y, force = 1) { ripples[nextRipple] = [x, y, 0.02, force]; nextRipple = (nextRipple + 1) % ripples.length; },
    sleep() { asleep = true; cancelAnimationFrame(raf); raf = 0; still(); },
    destroy() { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); canvas.removeEventListener('webglcontextlost', onLost); shots.forEach((s) => [s?.pic, s?.wet].forEach((t) => t && gl.deleteTexture(t))); gl.deleteTexture(blank); gl.deleteProgram(prog); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
