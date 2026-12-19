import { useEffect, useRef } from 'react';

interface WaveCanvasSectionProps {
  motionPaused: boolean;
}

const VERT_WAVE = `#version 300 es
precision highp float;
layout(location=0) in vec4 aLane;
layout(location=1) in vec4 aChar;
layout(location=2) in float aSea;
uniform vec2 uRes, uC, uMouse;
uniform vec4 uText;
uniform float uTime, uFlow, uRise, uZoom, uLip, uFade;
out vec2 vUv;
out vec3 vCol;
out float vA;
flat out float vGlyph;
const float B = .13, PI = 3.14159265;
float hash(float n){ return fract(sin(n*91.7)*43758.5453); }

void main(){
  float r0=aLane.x, d=aLane.y, n=aLane.z, size=aLane.w, seed=aChar.w;
  float start=aSea>.5 ? -(uRes.x-uC.x)/r0-.15 : .4;
  float run=(uTime*26.+uFlow)*(.75+.5*hash(seed))/r0;
  float i=aSea>.5 ? n-aChar.x : aChar.x;
  float phi=start+mod(i*d+run,n*d);
  float lip=PI+asin(clamp(uLip/r0,0.,.95))+(hash(seed+3.)-.5)*.5;
  float head=mix(-.3,lip,uRise)+.05*sin(uTime*1.3+seed);
  float past=max(phi-head,0.)/.42;
  float k=exp(-B*max(phi,0.));
  float swell=1.+.022*sin(phi*2.6-uTime*1.1+r0*.012);
  float r=r0*k*swell;
  vec2 p, t;
  if(phi<0.){
    p=vec2(-phi*r0,-r0+3.5*sin(phi*r0*.011+uTime*1.2+r0*.03));
    t=vec2(-1.,0.);
  } else {
    p=r*vec2(-sin(phi),-cos(phi));
    t=normalize(vec2(-cos(phi),sin(phi))-B*vec2(-sin(phi),-cos(phi)));
  }
  float h=hash(aChar.x*1.7+seed*13.), a=0.;
  if(past>0.){
    p+=t*past*40.*(h-.2)+vec2(past*70.*h,-past*past*(60.+120.*h));
    a=past*(h-.5)*5.;
  }
  p=uC+p*uZoom;
  size*=k*uZoom;
  vec2 away=p-uMouse;
  float m=exp(-dot(away,away)/5200.);
  p+=normalize(away+.01)*m*26.;
  a+=m*(h-.5)*1.6;
  if(aSea>.5) t=-t;
  float ca=cos(a), sa=sin(a);
  t=vec2(t.x*ca-t.y*sa,t.x*sa+t.y*ca);
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)-.5;
  vec2 at=p+(q.x*t*.6+q.y*vec2(-t.y,t.x))*size;
  bool drop=past>.25&&h>.45;
  vGlyph=drop?95.:aChar.y;
  vUv=q+.5;
  float edge=aSea>.5 ? 1.-smoothstep(.42,.72,phi) : smoothstep(.5,.82,phi);
  float deep=mix(1.,.3,clamp((r0-uLip*.4)/(uRes.y*1.05),0.,1.));
  vec2 b=max(uText.xy-p,p-uText.zw);
  float clear=smoothstep(-10.,70.,max(b.x,b.y));
  vA=edge*deep*(1.-smoothstep(.1,1.,past))*clear*uFade*(aChar.z>3.5?.72:1.);
  vCol=aChar.z<.5?vec3(.07,.69,.94):aChar.z<1.5?vec3(1.,.16,.6):aChar.z<2.5?vec3(1.,.88,.05):aChar.z<3.5?vec3(.55,.9,.62):vec3(.8,.84,.9);
  if(drop) vCol=h>.8?vec3(1.,.16,.6):h>.62?vec3(.07,.69,.94):vec3(1.,.88,.05);
  gl_Position=vA<.01?vec4(2.,2.,0.,1.):vec4(at/uRes*2.-1.,0.,1.);
}`;

const FRAG_WAVE = `#version 300 es
precision mediump float;
uniform sampler2D uAtlas;
in vec2 vUv;
in vec3 vCol;
in float vA;
flat in float vGlyph;
out vec4 o;
void main(){
  float g=floor(vGlyph+.5);
  vec2 cell=vec2(mod(g,16.),floor(g/16.));
  float a=texture(uAtlas,vec2((cell.x+vUv.x)/16.,1.-(cell.y+1.-vUv.y)/6.)).a*vA;
  o=vec4(vCol*a,a);
}`;

const TOKEN_RE = /("[^"]*"|'[^']*'|`[^`]*`)|\b(def|class|return|if|elif|else|for|in|while|not|and|or|with|as|try|except|raise|None|True|False|self|const|let|export|async|await|function|new|throw|null|true|false|pub|fn|mut|impl|struct|match|Some|Ok|Err|lambda|yield|is)\b|([A-Za-z_]\w*)(?=\()|(\b\d[\w.]*)/g;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export default function WaveCanvasSection({ motionPaused }: WaveCanvasSectionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const palRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const words = wordsRef.current;
    const pal = palRef.current;
    if (!wrap || !canvas || !words || !pal) return;

    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, VERT_WAVE);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_WAVE);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const uMap = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!uMap.has(name)) uMap.set(name, gl.getUniformLocation(prog, name));
      return uMap.get(name)!;
    };

    const bufs = [4, 4, 1].map((size, idx) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(idx);
      gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(idx, 1);
      return b;
    });

    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let raf = 0;
    let visible = false;
    let disposed = false;
    let instCount = 0;
    let snippets: string[] = [];
    let q = 1, r = 1, s = 100, tSmooth = -1, flow = 0, lastTop = 0;
    const center = { x: 0, y: 0 };
    const mouse = { x: -9999, y: -9999 };
    const palSway = { x: 0 };
    const reduced = motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderFrame = (now: number) => {
      const g = wrap.getBoundingClientRect();
      const h = reduced ? 0.5 : clamp(-g.top / Math.max(1, g.height - r));
      tSmooth = tSmooth < 0 ? h : tSmooth + (h - tSmooth) * 0.14;
      flow += 0.5 * clamp(lastTop - g.top, -60, 60);
      lastTop = g.top;

      const sec = reduced ? 0 : now / 1000;
      const l = ramp(tSmooth, 0, 0.42);
      const m = ramp(tSmooth, 0.7, 1);
      const zoom = 1 + m * m * 7;
      const p = 1 - Math.pow(1 - ramp(tSmooth, 0.06, 0.44), 3);

      palSway.x += (clamp((mouse.x - center.x) / q, -0.5, 0.5) * (mouse.x > -999 ? 1 : 0) - palSway.x) * 0.05;

      gl.uniform2f(u('uC'), center.x, center.y);
      gl.uniform2f(u('uMouse'), mouse.x, mouse.y);
      gl.uniform1f(u('uTime'), sec);
      gl.uniform1f(u('uFlow'), flow);
      gl.uniform1f(u('uRise'), reduced ? 1 : 0.12 + 0.88 * l * l * (3 - 2 * l));
      gl.uniform1f(u('uZoom'), zoom);
      gl.uniform1f(u('uFade'), 1 - ramp(m, 0.75, 1));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, instCount);

      const px = center.x + (1 - p) * (q - center.x + s) + palSway.x * s * 0.7 + Math.sin(0.8 * sec) * s * 0.1;
      const py = r - center.y + 0.98 * s + Math.sin(1.7 * sec) * s * 0.04 - m * s * 0.8;
      const rot = -5 + 4 * Math.sin(1.2 * sec) - (1 - p) * 10 + 14 * palSway.x;
      pal.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%) rotate(${rot}deg) scale(${1 - 0.75 * m})`;
      pal.style.opacity = String(1 - ramp(m, 0.5, 0.85));
      words.style.opacity = String(1 - ramp(tSmooth, 0.7, 0.8));
    };

    const tick = (now: number) => {
      raf = visible ? requestAnimationFrame(tick) : 0;
      renderFrame(now);
    };

    const rebuildLanes = () => {
      if (!snippets.length) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      q = canvas.clientWidth;
      r = canvas.clientHeight;
      canvas.width = q * dpr;
      canvas.height = r * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const portrait = q / Math.max(1, r) < 0.9;
      s = portrait ? Math.min(0.34 * q, 0.19 * r) : Math.min(0.27 * r, 0.17 * q);
      center.x = q * (portrait ? 0.46 : 0.36);
      center.y = r * (portrait ? 0.36 : 0.45);

      const maxR = 1.5 * Math.hypot(center.x, r - center.y);
      const lanes: number[] = [];
      const chars: number[] = [];
      const sea: number[] = [];
      const baseSize = clamp(q / 100, 10, 14.5);

      for (let rad = s, row = 0; rad < maxR; row++) {
        const c = baseSize * Math.pow(rad / s, 0.3);
        const d = (0.6 * c) / (1.0084 * rad);
        const line = snippets[row % snippets.length];
        const inks = new Uint8Array(line.length).fill(4);
        for (const m of line.matchAll(TOKEN_RE)) {
          inks.fill(m[1] ? 2 : m[2] ? 1 : m[3] ? 0 : 3, m.index!, m.index! + m[0].length);
        }
        const pushArc = (span: number, isSea: number) => {
          const n = Math.ceil(span / d);
          for (let i = 0; i < n; i++) {
            const ch = line.charCodeAt(i % line.length) - 32;
            if (ch) {
              lanes.push(rad, d, n, c);
              chars.push(i, ch, inks[i % line.length], row + 1);
              sea.push(isSea);
            }
          }
        };
        pushArc(Math.PI + 1.8, 0);
        if (rad - s < center.y) pushArc((q - center.x) / rad + 1, 1);
        rad += 1.42 * c;
      }

      instCount = sea.length;
      [lanes, chars, sea].forEach((arr, idx) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[idx]);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      });

      const cr = canvas.getBoundingClientRect();
      const wr = words.getBoundingClientRect();
      gl.uniform4f(u('uText'), wr.left - cr.left, cr.bottom - wr.bottom, wr.right - cr.left, cr.bottom - wr.top);
      gl.uniform2f(u('uRes'), q, r);
      gl.uniform1f(u('uLip'), q * (portrait ? 0.34 : 0.17));
      pal.style.width = `${1.02 * s}px`;
      if (reduced) renderFrame(0);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(tick);
    });
    const ro = new ResizeObserver(rebuildLanes);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const cr = canvas.getBoundingClientRect();
      mouse.x = e.clientX - cr.left;
      mouse.y = cr.bottom - e.clientY;
    };
    const onPointerLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    Promise.all([
      fetch('/wave.json').then((res) => res.json()),
      document.fonts.load('600 60px mono').catch(() => {}),
    ]).then(([data]) => {
      if (disposed || !Array.isArray(data)) return;
      snippets = data;

      const atlas = document.createElement('canvas');
      atlas.width = 640;
      atlas.height = 384;
      const ctx = atlas.getContext('2d')!;
      ctx.font = '600 60px mono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 95; i++) {
        ctx.fillText(String.fromCharCode(32 + i), (i % 16) * 40 + 20, (i >> 4) * 64 + 33);
      }
      ctx.fillRect(608, 340, 24, 24);

      gl.activeTexture(gl.TEXTURE0);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(u('uAtlas'), 0);

      lastTop = wrap.getBoundingClientRect().top;
      pal.hidden = false;
      ro.observe(canvas);
      io.observe(wrap);
      rebuildLanes();
    }).catch(() => {});

    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', onPointerLeave);

    return () => {
      disposed = true;
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      bufs.forEach((b) => gl.deleteBuffer(b));
      gl.deleteTexture(tex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [motionPaused]);

  return (
    <div ref={wrapRef} className="wave">
      <div className="wave-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div ref={wordsRef} className="wave-words">
          <h2>This wave is real code.</h2>
          <p className="lead">It comes from six tools I wrote and put on GitHub.</p>
        </div>
        <div ref={palRef} className="wave-pal" hidden aria-hidden="true">
          <svg viewBox="0 0 24 17" shapeRendering="crispEdges">
            <g transform="translate(3 0)">
              <rect x="4" y="0" width="8" height="1" fill="#f1f4f6" />
              <rect x="4" y="1" width="1" height="1" fill="#f1f4f6" />
              <rect x="5" y="1" width="4" height="1" fill="#12b1f0" />
              <rect x="9" y="1" width="3" height="1" fill="#f1f4f6" />
              <rect x="4" y="2" width="8" height="1" fill="#f1f4f6" />
              <rect x="1" y="3" width="14" height="1" fill="#ffe00d" />
              <rect x="0" y="4" width="16" height="1" fill="#ffe00d" />
              <rect x="0" y="5" width="16" height="1" fill="#ffe00d" />
              <rect x="0" y="6" width="16" height="1" fill="#ffe00d" />
              <rect x="0" y="7" width="16" height="1" fill="#ffe00d" />
              <rect x="0" y="8" width="1" height="1" fill="#ffe00d" />
              <rect x="1" y="8" width="2" height="1" fill="#ec0d80" />
              <rect x="3" y="8" width="1" height="1" fill="#ffe00d" />
              <rect x="4" y="8" width="8" height="1" fill="#1d1d25" />
              <rect x="12" y="8" width="1" height="1" fill="#ffe00d" />
              <rect x="13" y="8" width="2" height="1" fill="#ec0d80" />
              <rect x="15" y="8" width="1" height="1" fill="#ffe00d" />
              <rect x="1" y="9" width="14" height="1" fill="#ffe00d" />
              <g className="bn-eyes" fill="#1d1d25">
                <rect x="6" y="5" width="2" height="2" />
                <rect x="12" y="5" width="2" height="2" />
              </g>
              <rect x="2" y="10" width="2" height="4" fill="#ffe00d" />
              <rect x="5" y="10" width="2" height="4" fill="#ffe00d" />
              <rect x="9" y="10" width="2" height="4" fill="#ffe00d" />
              <rect x="12" y="10" width="2" height="4" fill="#ffe00d" />
            </g>
            <g transform="translate(0 13)">
              <rect x="20" y="0" width="4" height="1" fill="#ec0d80" />
              <rect x="0" y="1" width="23" height="1" fill="#ec0d80" />
              <rect x="1" y="2" width="20" height="1" fill="#ec0d80" />
              <rect x="3" y="3" width="16" height="1" fill="#12b1f0" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
