/**
 * Hero WebGL: "gota de tinta azul pasamontañas" — metaballs con ruido que
 * persiguen el cursor con retraso y se deforman con la velocidad.
 * WebGL1 puro (sin dependencias, ~2KB). Se pausa fuera de pantalla.
 */
import { reduced } from '../core/env'

const vert = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const frag = `
precision highp float;
uniform vec2 uRes; uniform vec2 uMouse; uniform float uTime; uniform float uVel; uniform vec3 uColor;
// simplex 2d (Ashima)
vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.);vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
m*=1.79284291400159-.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float ball(vec2 uv, vec2 c, float r){ float d = length(uv-c); return r*r/(d*d+1e-4); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x/uRes.y;
  vec2 q = vec2(uv.x*asp, uv.y); vec2 m = vec2(uMouse.x*asp, uMouse.y);
  float t = uTime*.35;
  float n = snoise(q*2.2 + t)*.035 + snoise(q*5.0 - t*1.3)*.012;
  float r = .085 + uVel*.05;
  float f = ball(q+n, m, r);
  f += ball(q+n, m + vec2(cos(t*1.7), sin(t*1.3))*.13, .055);
  f += ball(q+n, m + vec2(sin(t*1.1), cos(t*1.9))*.17, .042);
  float a = smoothstep(.92, 1.04, f);
  // borde interior más claro para dar volumen
  float rim = smoothstep(1.04, 1.9, f);
  vec3 col = mix(uColor*1.25, uColor, rim);
  gl_FragColor = vec4(col*a, a*.96);
}`

export function initHeroGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true, alpha: true })
  if (!gl) return
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const uRes = u('uRes'), uMouse = u('uMouse'), uTime = u('uTime'), uVel = u('uVel'), uColor = u('uColor')
  gl.uniform3f(uColor, 42 / 255, 63 / 255, 245 / 255)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const dpr = Math.min(devicePixelRatio, 1.5)
  const resize = () => {
    canvas.width = canvas.clientWidth * dpr
    canvas.height = canvas.clientHeight * dpr
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uRes, canvas.width, canvas.height)
  }
  resize()
  addEventListener('resize', resize)

  const target = { x: 0.72, y: 0.42 }, cur = { x: 0.72, y: 0.42 }
  let vel = 0, idle = true
  const section = canvas.parentElement!
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect()
    target.x = (e.clientX - r.left) / r.width
    target.y = 1 - (e.clientY - r.top) / r.height
    idle = false
  })
  section.addEventListener('pointerleave', () => (idle = true))

  let visible = true, raf = 0
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop() }).observe(canvas)
  const t0 = performance.now()
  const loop = () => {
    raf = 0
    if (!visible) return
    const t = (performance.now() - t0) / 1000
    if (idle) { target.x = 0.7 + Math.sin(t * 0.4) * 0.12; target.y = 0.38 + Math.cos(t * 0.33) * 0.12 }
    const px = cur.x, py = cur.y
    cur.x += (target.x - cur.x) * 0.06
    cur.y += (target.y - cur.y) * 0.06
    vel += (Math.min(Math.hypot(cur.x - px, cur.y - py) * 40, 1) - vel) * 0.1
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(uMouse, cur.x, cur.y)
    gl.uniform1f(uTime, reduced ? 0 : t)
    gl.uniform1f(uVel, vel)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!reduced) raf = requestAnimationFrame(loop)
  }
  loop()
}
