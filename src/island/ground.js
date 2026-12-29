// ── Země a voda ──────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { PI, floor, lerp, smoothstep, hash } from '../core/math.js'
import { scene } from '../core/render.js'
import { add } from '../core/shapes.js'
import { SEA, PLAZAS, AREA, COLS, ROWS, layers, read } from './shape.js'

export const rgb = hex => `vec3(${new THREE.Color(hex).toArray().map(n => n.toFixed(4))})`
export const world = { time: { value: 0 }, fieldA: { value: null }, fieldB: { value: null }, clouds: { value: null } }
{ // šum předpočítaný do opakující se textury: červená = jeden stupeň, zelená = tři přes sebe. V shaderu je pak skoro zadarmo.
  const N = 512, CELL = 16, data = new Uint16Array(N * N * 2), grids = [32, 64, 128].map(n => Float32Array.from({ length: n * n }, (_, i) => hash(i % n + 3, floor(i / n) + 7)))
  const tiled = (x, y, o) => {
    const n = 32 << o, g = grids[o], i = floor(x), j = floor(y), u = smoothstep(x - i, 0, 1), v = smoothstep(y - j, 0, 1), a = i % n, b = (i + 1) % n, c = j % n * n, d = (j + 1) % n * n
    return lerp(lerp(g[a + c], g[b + c], u), lerp(g[a + d], g[b + d], u), v)
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / CELL, y = j / CELL, one = tiled(x, y, 0), o = (j * N + i) * 2
    data[o] = THREE.DataUtils.toHalfFloat(one)
    data[o + 1] = THREE.DataUtils.toHalfFloat(one * .55 + tiled(x * 2, y * 2, 1) * .3 + tiled(x * 4, y * 4, 2) * .15)
  }
  const t = world.clouds.value = new THREE.DataTexture(data, N, N, THREE.RGFormat, THREE.HalfFloatType)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
}
export function pack(...names) { // čtyři vrstvy mřížky do jedné textury
  const data = new Uint16Array(COLS * ROWS * 4)
  names.forEach((k, c) => { const a = layers[k]; for (let i = 0; i < a.length; i++) data[i * 4 + c] = THREE.DataUtils.toHalfFloat(a[i]) })
  const t = new THREE.DataTexture(data, COLS, ROWS, THREE.RGBAFormat, THREE.HalfFloatType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}
export const GLSL = `
uniform sampler2D fieldA, fieldB, clouds; uniform float time;
vec2 place(vec2 p) { return (p - vec2(${AREA.x}., ${AREA.z}.)) / vec2(${AREA.w}., ${AREA.d}.); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { float n = hash(p); return vec2(n, hash(p + n + 7.1)); }
float noise(vec2 p) { return texture2D(clouds, p / 32.).r; }
float fbm(vec2 p) { return texture2D(clouds, p / 32.).g; }
vec3 cells(vec2 p) { // x = vzdálenost od spáry, yz = střed kamene
  vec2 i = floor(p), f = fract(p), c = vec2(0.); float a = 9., b = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), o = .5 + .36 * (hash2(i + g) * 2. - 1.), r = g + o - f; float d = length(r);
    if (d < a) { b = a; a = d; c = i + g + o; } else if (d < b) b = d;
  }
  return vec3(b - a, c);
}`
export const TURF = `
vec3 meadow(vec2 p, float big, float mid) {
  // Tráva: velké skvrny, menší fleky a krátké tahy štětcem
  vec3 grass = mix(${rgb('#79bd56')}, ${rgb('#8ecb5f')}, smoothstep(.36, .44, big + (mid - .5) * .16));
  grass = mix(grass, ${rgb('#a4d86c')}, smoothstep(.52, .56, big + (mid - .5) * .3));
  vec2 cell = p * vec2(2.7, 1.9), id = floor(cell), r = hash2(id), q = fract(cell) - .5 - (r - .5) * .5;
  float tick = smoothstep(.075, .035, abs(abs(q.x) - .1 - q.y * -.25)) * smoothstep(.2, .14, abs(q.y)) * step(.55, r.y);
  grass = mix(grass, r.x < .5 ? ${rgb('#6aac4b')} : ${rgb('#b9e580')}, tick * .75);
  return grass;
}
vec3 beach(vec2 p) {
  // Písek: vlnky, zrnka a mokrý okraj
  vec3 sand = mix(${rgb('#f3d79c')}, ${rgb('#fae6b6')}, smoothstep(.4, .52, fbm(p * .26 + 5.)));
  float rip = smoothstep(.72, .92, sin(p.y * 5.2 + noise(p * .7) * 7. + p.x * .6)) * smoothstep(.46, .6, noise(p * .3 + 20.));
  sand = mix(sand, ${rgb('#e6c385')}, rip * .55);
  vec2 dot2 = fract(p * 5.) - .5 - (hash2(floor(p * 5.)) - .5) * .6;
  sand = mix(sand, hash(floor(p * 5.) + 1.) < .5 ? ${rgb('#d9ae74')} : ${rgb('#fff6dc')}, smoothstep(.1, .06, length(dot2)) * step(.72, hash(floor(p * 5.) + 9.)));
  return sand;
}`
const GROUND = `${TURF}
varying vec3 vAt; varying vec3 vUp;
vec3 stoneColor(float h) { return h < .3 ? ${rgb('#e6d3b3')} : h < .55 ? ${rgb('#d9bf9b')} : h < .8 ? ${rgb('#cdb596')} : ${rgb('#e3c39c')}; }
vec3 slice(vec2 q, vec3 base) { // mozaika: plátek pomeranče
  float r = length(q), a = atan(q.y, q.x) / 6.28318 * 9., s = abs(fract(a) - .5);
  vec3 c = mix(${rgb('#ffb347')}, ${rgb('#ffc76b')}, step(.5, hash(floor(q * 3.) + 3.)));
  c = mix(c, ${rgb('#fff0cf')}, max(smoothstep(.5 - .09 / max(r, .2), .5 - .04 / max(r, .2), s), smoothstep(.24, .18, r)));
  c = mix(c, ${rgb('#fff0cf')}, smoothstep(1.26, 1.3, r));
  c = mix(c, ${rgb('#f3923a')}, smoothstep(1.42, 1.46, r));
  return mix(c, base, smoothstep(1.7, 1.74, r));
}
vec3 groundColor(vec3 w, vec3 up) {
  vec2 p = w.xz; vec4 a = texture2D(fieldA, place(p)), b = texture2D(fieldB, place(p));
  float big = fbm(p * .17), mid = noise(p * .9 + big * 4.), fine = noise(p * 4.5);
  vec3 grass = meadow(p, big, mid), sand = beach(p); // na kraji je písek mokrý
  sand = mix(sand, ${rgb('#dcb67c')}, smoothstep(.95, .8, a.r + (mid - .5) * .7 + .12 * sin(time * .9 + p.x * .4)) * .8);
  // Okraj trávníku je obloučkový, s tmavším lemem a stínem na písku
  float scallop = (noise(p * .8 + 3.) - .5) * 1.1 + (noise(p * 2.7) - .5) * .5;
  float patchy = a.a - 3.4 * smoothstep(.6, .74, fbm(p * .2 + 31.)) * step(ridgeLine(p.x) + 1., p.y);
  float lawn = min(a.r - 1.15 + scallop * .7, -patchy + scallop);
  vec3 c = mix(sand * mix(vec3(1.), vec3(.86, .83, .84), smoothstep(-.3, -.05, lawn)), mix(${rgb('#5f9f47')}, grass, smoothstep(.1, .16, lawn)), smoothstep(-.02, .02, lawn));
  float green = smoothstep(0., .3, lawn);
  // Strmé svahy: hlína a kámen ve vrstvách
  float layer = fract(w.y * 1.25 + noise(p * .9) * .7);
  vec3 rock = mix(${rgb('#a88a6d')}, ${rgb('#c2a482')}, smoothstep(.4, .46, layer)); rock = mix(rock, ${rgb('#8d7158')}, smoothstep(.9, .94, layer) * .7);
  c = mix(c, rock, smoothstep(.8, .72, up.y + (fine - .5) * .12) * smoothstep(-.6, -.1, w.y - ${SEA.toFixed(2)}));
  // Cesta: ušlapaná hlína a celé oblázky, na okraji se rozsypávají do trávy
  if (a.g > -.9) {
  float dirt = smoothstep(-.05, .02, a.g - .28 + (noise(p * 2.2) - .5) * .7);
  c = mix(c, mix(${rgb('#d8b487')}, ${rgb('#e6c79a')}, smoothstep(.45, .55, noise(p * 1.6))), dirt * smoothstep(-15.5, -13.8, p.x + (mid - .5) * 2.));
  vec3 s = cells(p * vec2(1.15, 1.3)); vec2 mid2 = s.yz / vec2(1.15, 1.3);
  float on = step(.12, texture2D(fieldA, place(mid2)).g) * step(texture2D(fieldA, place(mid2)).b, -.2), rim = smoothstep(.1, .16, s.x) * on;
  vec2 lit = normalize(p - mid2 + 1e-4);
  c = mix(c, c * vec3(.74, .72, .74), smoothstep(.02, .1, s.x) * on);
  c = mix(c, stoneColor(hash(floor(s.yz * 7.))) * (1. + .09 * dot(lit, vec2(-.6, -.8)) * smoothstep(.45, .16, s.x)) * (.97 + .06 * fine), rim);
  }
  // Náměstí: dlažba v kruzích
  if (a.b > -1.) {
    vec2 o = p.x < 14. ? vec2(${PLAZAS[0][0]}., ${PLAZAS[0][1]}) : vec2(${PLAZAS[1][0]}., ${PLAZAS[1][1]}), k = p - o;
    float R = p.x < 14. ? ${PLAZAS[0][2]} : ${PLAZAS[1][2]}., d = length(k), ring = floor(d / .92), n = max(5., floor(6.28318 * (ring + .5) * .92 / 1.3));
    float an = (atan(k.y, k.x) / 6.28318 + .5) * n + ring * .37, h = hash(vec2(ring, mod(floor(an), n)) + 2.3);
    vec2 l = vec2((fract(an) - .5) * 6.28318 * d / n, (fract(d / .92) - .5) * .92), half2 = vec2(3.14159 * (ring + .5) * .92 / n, .46) - .045;
    float e = length(max(abs(l) - half2 + .17, 0.)) - .17, there = step((ring + .5) * .92, R - .3 - h * .9);
    vec3 grout = mix(${rgb('#b9996f')}, ${rgb('#8fae62')}, smoothstep(.55, .62, noise(p * 1.4 + 8.)));
    vec3 tile = mod(ring, 4.) == 3. ? mix(${rgb('#d99a73')}, ${rgb('#cf8d6b')}, step(.5, h)) : stoneColor(h);
    tile *= 1. - .1 * smoothstep(-.12, 0., e) * step(0., l.y) + .05 * smoothstep(-.12, 0., e) * step(l.y, 0.); tile *= .96 + .08 * fine;
    c = mix(c, grout, there); c = mix(c, tile, there * smoothstep(.0, -.035, e));
    if (p.x < 14.) c = slice(k, c);
  }
  // Pod vodou a měkké stíny pod věcmi
  c = mix(c, ${rgb('#cfe0b4')}, smoothstep(0., .5, max(-a.r, b.g)) * .5);
  return c * mix(vec3(1.), vec3(.52, .55, .68), b.b);
}`
export function groundMesh() {
  const g = new THREE.PlaneGeometry(94, 42, 376, 168).rotateX(-PI / 2).translate(0, 0, -3), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, read('height', p.getX(i), p.getZ(i)))
  g.computeVertexNormals()
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(1.22, 1.2, 1.16) })
  m.userData.outlineParameters = { visible: false }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, world)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vUp = normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}\nfloat ridgeLine(float x) { return -11.8 + .9 * sin(x * .23 + .6); }\n${GROUND}`)
      .replace('#include <map_fragment>', 'diffuseColor.rgb *= groundColor(vAt, normalize(vUp));')
  }
  const mesh = add(scene, g, m)
  mesh.castShadow = false
  mesh.renderOrder = .5 // až po věcech, ať se nepočítá pod nimi
}
export function waterMesh(geo, y, field, [shallow, middle, deep, glint], clear, parent = scene) {
  const m = new THREE.ShaderMaterial({ uniforms: world, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vAt, vIn; void main() { vec4 w = modelMatrix * vec4(position, 1.); vAt = w.xyz; vIn = position; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vAt, vIn; ${GLSL}
      void main() {
        vec2 p = vAt.xz; float s = ${field}, t = time; if (s < -.35) discard; // s = jak daleko od břehu
        vec2 w = p + .5 * vec2(noise(p * .6 + t * .3), noise(p * .6 + 9. - t * .26));
        float n = noise(p * .4 + t * .09);
        vec3 c = mix(${rgb(shallow)}, ${rgb(middle)}, smoothstep(1.5, 2.1, s * .75 + n * 1.5));
        c = mix(c, ${rgb(deep)}, smoothstep(5.2, 6.4, s * .75 + n * 2.4));
        float web = 1. - smoothstep(.015, .07, cells(w * vec2(.72, 1.) + .35 * vec2(noise(p * 1.3), noise(p * 1.3 + 5.))).x);
        c = mix(c, ${rgb(glint)}, web * mix(.5, .07, smoothstep(1., 9., s)));
        float dash = smoothstep(.83, .85, noise(vec2(p.x * .55 + t * .22, p.y * 3.4))) * smoothstep(.45, .6, noise(p * .22 - t * .05));
        c = mix(c, vec3(1.), dash * .75 * smoothstep(.6, 1.6, s));
        float wob = (noise(p * 1.7 + t * .35) - .5) * .5, k = fract(t * .13 + noise(p * .12) * .8), line = abs(s - 2.6 * (1. - k) + wob);
        float foam = max(smoothstep(.2, .14, s + wob * .5), smoothstep(.13, .08, line) * smoothstep(0., .25, k) * .9);
        float a = mix(${clear}, .97, smoothstep(.3, 5., s));
        gl_FragColor = vec4(mix(c, vec3(1.), foam), max(a, foam));
        #include <colorspace_fragment>
      }` })
  m.userData.outlineParameters = { visible: false }
  const w = add(parent, geo.rotateX(-PI / 2), m, 0, y)
  w.castShadow = w.receiveShadow = false
  w.renderOrder = 1
  return w
}
