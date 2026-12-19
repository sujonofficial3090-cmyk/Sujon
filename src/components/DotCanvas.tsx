import { useEffect, useRef } from 'react';

interface DotCanvasProps {
  motionPaused: boolean;
  icon?: string;
}

const VERT_SHADER = `
precision highp float;
uniform float uAspect, uTime, uShape, uRings;
uniform vec3 uTurn, uFit;
uniform vec2 uLight;
attribute vec3 aShape;
attribute vec4 aRandom;
attribute vec2 aGlobe;
uniform float uIntro, uGlobe, uHills, uSize, uScroll;
varying float vAlpha;
varying float vWarm;

float ease(float t){
  return t < .5 ? 4.*t*t*t : 1. - pow(-2.*t+2., 3.)/2.;
}

vec3 turn(vec3 p, vec3 a){
  float c = cos(a.x), s = sin(a.x);
  p = vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x);
  c = cos(a.y); s = sin(a.y);
  p = vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z);
  c = cos(a.z); s = sin(a.z);
  return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z);
}

void main(){
  vec4 r = aRandom;
  vec3 cloud = vec3((r.x-.5)*uAspect*3.4, mod(r.y*3.+uTime*.02*(.4+r.z)+uScroll*(.12+r.w*.3),3.)-1.5, r.z*2.4-1.8);
  vec3 turned = turn(aShape, uTurn);
  vec3 shape = turned*uFit.x + vec3(uFit.yz, 0.);
  shape += vec3(sin(uTime+r.x*60.), cos(uTime*.8+r.y*60.), 0.)*.004;

  vec2 away = shape.xy - uLight;
  float near = exp(-dot(away, away)*16.);
  shape.xy += normalize(away + .0001)*near*.09*(.3+r.w);

  float y = aGlobe.x, ring = sqrt(max(0., 1.-y*y)), angle = aGlobe.y;
  vec3 globe = turn(vec3(cos(angle)*ring, y, sin(angle)*ring), vec3(uTime*.12, .35, 0.))*min(.8, uAspect*.86);

  vec2 ground = vec2((r.x-.5)*uAspect*4.2, r.y*4.2-3.4);
  float hill = sin(ground.x*1.4+uTime*.16)*.2 + sin(ground.x*2.9-ground.y*1.7+uTime*.1)*.11 + sin(ground.y*2.6+ground.x*.7)*.12 + sin(ground.x*6.1+ground.y*4.)*.025;
  vec3 hills = vec3(ground.x, -.92+hill*(1.+(-ground.y)*.28), ground.y);

  float delay = r.w*.45;
  float t = ease(clamp((uShape-delay)/.55, 0., 1.));
  vec3 p = mix(cloud, shape, t);

  float e = ease(clamp((uIntro-r.z*.45)/.55, 0., 1.));
  p = mix(vec3(uFit.yz, -.4)+(r.xyz-.5)*.06, p, e) + vec3(sin(r.y*40.), cos(r.x*31.), r.w)*sin(e*3.1416)*.35;

  float g = ease(clamp((uGlobe-delay)/.55, 0., 1.));
  p = mix(p, globe, g);

  float h = ease(clamp((uHills-delay)/.55, 0., 1.));
  p = mix(p, hills, h);

  float light = exp(-dot(p.xy-uLight, p.xy-uLight)*5.);
  float depth = smoothstep(-.6, .6, turned.z/max(.2, mix(.2, 1.3, uRings)));
  float cloudAlpha = step(.72, r.w)*(.08+r.z*.3) + light*.12;
  float a = mix(cloudAlpha, (mix(.16+depth*.75, .1+depth*.5, uRings)+light*.35)*mix(1., smoothstep(-.6, -.3, shape.y), uRings), t);
  a = mix(a, (.12+.75*smoothstep(-.5, .8, globe.z))+light*.3, g);
  a = mix(a, (.16+.75*smoothstep(-.2, .35, hill))*smoothstep(-3.5, -1.6, ground.y)+light*.5, h);

  vAlpha = clamp(a*(.65+r.y*.55), 0., 1.)*smoothstep(0., .25, uIntro+.1);
  vWarm = clamp(light*.6+depth*.2*t, 0., 1.);
  float w = max(.35, 3.0-p.z);
  gl_Position = vec4(p.x*3.0/uAspect, p.y*3.0, 0., w);
  gl_PointSize = uSize*(.6+r.z*r.z*1.1)*mix(1., .8, t)*min(1.8, 3.0/w);
}
`;

const FRAG_SHADER = `
precision mediump float;
varying float vAlpha;
varying float vWarm;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .28, d)*vAlpha;
  if(a < .01) discard;
  gl_FragColor = vec4(mix(vec3(.808, .894, .624), vec3(.98, .98, .94), vWarm)*a, a);
}
`;

const RINGS: [number, number][] = [[.78, .86], [.98, 1.22], [1.3, 1.36], [1.52, 1.86]];
const smoothstep = (a: number, b: number, c: number) => {
  const d = Math.max(0, Math.min(1, (c - a) / (b - a)));
  return d * d * (3 - 2 * d);
};

function sampleIconPoints(img: HTMLImageElement, count: number): Float32Array {
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, 320, 320);
  const { data } = ctx.getImageData(0, 0, 320, 320);
  const solid = (x: number, y: number) => data[(320 * y + x) * 4 + 3] > 128;
  const all: number[] = [];
  const edge: number[] = [];
  for (let y = 1; y < 319; y++) {
    for (let x = 1; x < 319; x++) {
      if (solid(x, y)) {
        all.push(x, y);
        if (!(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1))) {
          edge.push(x, y);
        }
      }
    }
  }
  const out = new Float32Array(3 * count);
  if (!all.length) return out;
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const pool = r < 0.4 && edge.length ? edge : all;
    const idx = 2 * Math.floor((Math.random() * pool.length) / 2);
    const z = r < 0.4 ? 0.24 * Math.random() - 0.12 : r < 0.85 ? 0.12 : -0.12;
    out.set([(pool[idx] + Math.random()) / 320 - 0.5, 0.5 - (pool[idx + 1] + Math.random()) / 320, z], 3 * i);
  }
  return out;
}

export default function DotCanvas({ motionPaused, icon }: DotCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(motionPaused);
  pausedRef.current = motionPaused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const prog = gl.createProgram();
    if (!prog) return;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT_SHADER], [gl.FRAGMENT_SHADER, FRAG_SHADER]] as const) {
      const sh = gl.createShader(type);
      if (!sh) return;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const activeCount = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < activeCount; i++) {
      const info = gl.getActiveUniform(prog, i);
      if (info) uniforms[info.name] = gl.getUniformLocation(prog, info.name);
    }

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 12000 : 26000;
    const light = { x: 9, y: 9, toX: 9, toY: 9 };
    const tilt = { x: 0, y: 0, toX: 0, toY: 0 };
    let w = 0, h = 0, aspect = 1, fit: [number, number, number] = [1, 0, 0], dpr = 1;
    let raf = 0, timeAcc = 0, lastNow = 0, ready = false, disposed = false;

    const bufs = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
    const bindAttr = (name: string, buf: WebGLBuffer | null, size: number, type: number = gl.FLOAT, norm = false) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, type, norm, 0, 0);
    };

    const resize = () => {
      w = window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = w / Math.max(1, h);
      fit = icon
        ? aspect > 1
          ? [Math.min(1.2, 0.72 * aspect), 0.55 * aspect, 0.16]
          : [Math.min(0.82, 1.35 * aspect), 0, 0.36]
        : aspect > 1
          ? [Math.min(0.95, 0.6 * aspect), 0, -0.1]
          : [0.95 * aspect, 0, 0.12];
      schedule();
    };

    const draw = (now: number) => {
      raf = 0;
      const services = [...document.querySelectorAll('.services-home')];
      if (
        disposed ||
        !ready ||
        services.some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= 0 && r.bottom >= h;
        })
      ) {
        return;
      }

      const paused = pausedRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const globeEl = document.querySelector('[data-dots="globe"]');
      const hillsEl = document.querySelector('[data-dots="hills"]');
      const scrollRatio = window.scrollY / Math.max(1, h);
      const shapeFactor = 1 - smoothstep(0.04, 0.8, scrollRatio);

      let globeDist = 9;
      if (globeEl) {
        const r = globeEl.getBoundingClientRect();
        globeDist = Math.abs((r.top + r.height / 2) / Math.max(1, h) - 0.5);
      }
      const globeFactor = 1 - smoothstep(0.35, 0.95, globeDist);
      const hillsFactor = hillsEl ? 1 - smoothstep(0.15, 0.95, hillsEl.getBoundingClientRect().top / Math.max(1, h)) : 0;

      if (!paused && shapeFactor + globeFactor + hillsFactor === 0 && now - lastNow < 30) {
        schedule();
        return;
      }

      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!paused) timeAcc += dt;

      const k = paused ? 1 : 1 - Math.exp(-6 * dt);
      light.x += (light.toX - light.x) * k;
      light.y += (light.toY - light.y) * k;
      if (!paused) {
        const tk = 1 - Math.exp(-3 * dt);
        tilt.x += (tilt.toX - tilt.x) * tk;
        tilt.y += (tilt.toY - tilt.y) * tk;
      }

      const turnVec: [number, number, number] = icon
        ? [-0.38 + 0.42 * Math.sin(0.5 * timeAcc) + 0.5 * tilt.x, 0.16 + 0.1 * Math.sin(0.37 * timeAcc) - 0.25 * tilt.y, 0]
        : [0.07 * timeAcc, 0.3 - 0.08 * tilt.y, -0.14 + 0.05 * tilt.x];

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform1f(uniforms.uAspect, aspect);
      gl.uniform3f(uniforms.uTurn, ...turnVec);
      gl.uniform3f(uniforms.uFit, ...fit);
      gl.uniform2f(uniforms.uLight, light.x, light.y);
      gl.uniform1f(uniforms.uRings, icon ? 0 : 1);
      gl.uniform1f(uniforms.uTime, timeAcc);
      gl.uniform1f(uniforms.uScroll, scrollRatio);
      gl.uniform1f(uniforms.uShape, shapeFactor);
      gl.uniform1f(uniforms.uGlobe, globeFactor);
      gl.uniform1f(uniforms.uHills, hillsFactor);
      gl.uniform1f(uniforms.uIntro, paused ? 1 : Math.min(1, timeAcc / 2.2));
      gl.uniform1f(uniforms.uSize, Math.max(2.1, h / (isMobile ? 330 : 300)) * dpr);

      bindAttr('aShape', bufs[0], 3);
      bindAttr('aRandom', bufs[1], 4, gl.UNSIGNED_BYTE, true);
      bindAttr('aGlobe', bufs[2], 2);

      gl.drawArrays(gl.POINTS, 0, count);
      if (!paused) schedule();
    };

    const schedule = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(draw);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const bx = (e.clientX / Math.max(1, w)) * 2 - 1;
      const by = 1 - (e.clientY / Math.max(1, h)) * 2;
      if (light.toX === 9) {
        light.x = bx * aspect;
        light.y = by;
      }
      light.toX = bx * aspect;
      light.toY = by;
      tilt.toX = bx;
      tilt.toY = by;
      schedule();
    };

    const initBuffers = (shapeData: Float32Array) => {
      if (disposed) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]);
      gl.bufferData(gl.ARRAY_BUFFER, shapeData, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[1]);
      gl.bufferData(gl.ARRAY_BUFFER, Uint8Array.from({ length: 4 * count }, () => Math.floor(Math.random() * 256)), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[2]);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        Float32Array.from({ length: 2 * count }, (_, idx) =>
          idx % 2 ? ((idx >> 1) * 2.399963229728653) % (Math.PI * 2) : 1 - (idx + 1) / count
        ),
        gl.STATIC_DRAW
      );
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      ready = true;
      lastNow = performance.now();
      schedule();
    };

    resize();
    if (!icon) {
      const shapeData = new Float32Array(3 * count);
      for (let i = 0; i < count; i++) {
        const [rMin, rMax] = RINGS[Math.floor(Math.pow(Math.random(), 0.8) * RINGS.length)];
        const rad = rMin + Math.random() * (rMax - rMin);
        const ang = Math.random() * Math.PI * 2;
        shapeData.set([Math.cos(ang) * rad, (Math.random() - 0.5) * 0.025, Math.sin(ang) * rad], 3 * i);
      }
      initBuffers(shapeData);
    } else {
      const img = new Image();
      img.onload = () => initBuffers(sampleIconPoints(img, count));
      img.src = icon;
    }

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', schedule);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', schedule);
      bufs.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, [motionPaused, icon]);

  return <canvas ref={canvasRef} className="dots" aria-hidden="true" />;
}
