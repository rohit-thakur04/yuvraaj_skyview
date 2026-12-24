export const vertex = `#version 300 es
in vec2 a; out vec2 p;
void main() { p = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }`;

// SEA is defined for the cut-out sea at the end of a page: it has a clear sky and a path of gold light.
export const fragment = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform float uTime, uMix, uAspect, uGlow;
uniform sampler2D uA, uB, uWetA, uWetB;
uniform vec4 uFitA, uFitB;   // where the canvas sits on the picture: uv = xy + p * zw
uniform vec4 uSetA, uSetB;   // far edge of the water, strength, has water, picture shape (w / h)
uniform vec2 uLod;
uniform vec3 uGainA, uGainB, uLiftA, uLiftB;
uniform vec4 uRip[6];        // x, y, age, force

float hash(vec2 v) { return fract(sin(dot(v, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }

// Lays the flat picture back down as a surface, so waves get smaller towards the horizon
vec2 plane(vec2 uv, vec4 s) { float z = max(uv.y - s.x, 0.) * 2.2; return vec2((uv.x - .5) * s.w / (z + .16), log(z + .07) * 1.35) * 7.; }

vec2 swell(vec2 q, float t, out float crest) {
  vec2 g = vec2(0.); float a = 1., f = 1., h = 0., sum = 0., ang = 1.2;
  for (int i = 0; i < WAVES; i++) {
    vec2 d = vec2(cos(ang), sin(ang)); float x = dot(q, d) * f + t * (.75 + .5 * sqrt(f)) + float(i) * 2.17;
    float e = exp(sin(x) - 1.), c = cos(x) * e;
    g += d * c * a; h += e * a; sum += a; q -= d * c * a * .22;
    ang += 2.39996; a *= .8; f *= 1.31;
  }
  crest = h / sum; return g / sum * 2.2;
}

vec4 living(sampler2D pic, sampler2D wet, vec4 fit, vec4 s, float lod, vec2 at, out float shine) {
  vec2 uv = fit.xy + at * fit.zw; shine = 0.;
  float m = s.z > 0. ? textureLod(wet, uv, 0.).r : 0.;
#ifdef SEA
  m = 1.;
#endif
  if (m < .01) return textureLod(pic, uv, lod);
  float z = max(uv.y - s.x, 0.) * 2.2, crest; vec2 q = plane(uv, s), g = swell(q, uTime, crest);
  for (int i = 0; i < 6; i++) {
    vec4 r = uRip[i]; if (r.w <= 0.) continue;
    vec2 v = q - plane(fit.xy + r.xy * fit.zw, s); float l = length(v), k = l - r.z * 2.1;
    g += v / (l + .2) * cos(k * 4.6) * exp(-k * k * 1.3 - r.z * 1.1) * r.w * 1.5;
  }
  float amp = (.0014 + .0098 * min(z, 1.3)) * s.y * m;
  vec4 c = textureLod(pic, uv + vec2(g.x * .5 / s.w, g.y) * amp, lod);
  float l = dot(c.rgb, vec3(.3, .6, .1)); shine = smoothstep(.5, .86, crest);
  c.rgb *= 1. + (crest - .4) * .15 * m * smoothstep(0., .3, z);
  c.rgb += l * l * l * shine * .2 * m * s.y;
  return c;
}

void main() {
  float shine;
#ifdef SEA
  vec4 c = living(uA, uWetA, uFitA, uSetA, uLod.x, p, shine);
  // light on the water under a low sun: a narrow path that widens and breaks up as it comes closer
  float w = .12 + p.y * .4, path = exp(-pow((p.x - .5) * uAspect / w, 2.)) * (1. - smoothstep(.12, .66, p.y)) * uGlow, lum = dot(c.rgb, vec3(.3, .6, .1));
  float hot = smoothstep(.16, .52, lum + shine * .28) * path;
  c.rgb = mix(c.rgb, vec3(1., .77, .46) * (.42 + lum * 1.25 + shine * .3), clamp(hot * .95 + path * .12, 0., 1.));
  o = vec4(clamp(c.rgb, 0., 1.) * c.a, c.a);
#else
  // the edge of the incoming tide, measured on the screen
  float e = p.x * uAspect, env = sin(uMix * 3.14159);
  float line = 1.13 - uMix * 1.28 + (sin(e * 2.9 + uTime * .9) * .55 + sin(e * 6.7 - uTime * 1.4) * .25 + sin(e * 13. + uTime * 2.1) * .1) * (.014 + .028 * env);
  float d = p.y - line; vec3 c = vec3(0.);
  if (d < .03) {
    float run = smoothstep(-.085, 0., d) * step(.001, uMix);   // a thin sheet of water running ahead
    vec2 at = p + vec2(noise(p * vec2(uAspect, 1.) * 16. + uTime * .8) - .5, noise(p * vec2(uAspect, 1.) * 13. - uTime) - .5) * .014 * run;
    c = living(uA, uWetA, uFitA, uSetA, uLod.x, at, shine).rgb * uGainA + uLiftA;
    c = mix(c, c * vec3(.74, .87, .89) + vec3(0., .02, .025), run * .75);
  }
  if (d > 0.) {
    float near = exp(-d * 13.);
    vec2 at = p + vec2(sin(p.y * 34. + uTime * 2.4 + e * 5.) * .010, sin(e * 17. + uTime * 2.) * .013) * near;
    vec3 b = living(uB, uWetB, uFitB, uSetB, uLod.y, at, shine).rgb * uGainB + uLiftB;
    b = mix(b, vec3(.05, .42, .47), near * .5);
    c = mix(c, b, smoothstep(0., .004, d));
  }
  if (uMix > .001 && uMix < .999) {   // foam: a bright broken lip, and lace trailing behind it
    vec2 q = p * vec2(uAspect, 1.); float n = noise(q * 34. + vec2(uTime * .6, 0.)) * .6 + noise(q * 82. - vec2(0., uTime)) * .4;
    float lip = smoothstep(1., .15, abs(d - .003) / (.0025 + .0085 * n)), lace = smoothstep(.52, .8, n) * exp(-max(d, 0.) * 26.) * step(0., d);
    c = mix(c, vec3(.97, .985, .98), clamp(lip * .85 + lace * .5, 0., 1.));
  }
  o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
#endif
}`;
