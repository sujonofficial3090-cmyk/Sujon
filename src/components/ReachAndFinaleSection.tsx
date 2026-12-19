import { useEffect, useRef } from 'react';
import { Github, Mail, MessageCircle } from 'lucide-react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface ReachAndFinaleSectionProps {
  motionPaused: boolean;
}

const FRAG_REACH = `
uniform sampler2D uA,uB;
uniform vec2 uRes,uHit;
uniform float uDpr,uCell,uGlow,uSpark,uFill,uTime;

float shade(vec4 t, vec2 c, vec3 key){
  vec3 n=normalize(t.rgb/max(t.a,.001)*2.-1.);
  vec2 d=uHit-c;
  float far=length(d)/uRes.x;
  float spot=max(dot(n,normalize(vec3(d/max(length(d),1.),.45))),0.)*exp(-far*far*9.);
  return (.1+.72*pow(max(dot(n,normalize(key)),0.),1.3)+uGlow*spot*.95)*smoothstep(.15,.7,t.a);
}

vec3 ramp(vec3 a, vec3 b, vec3 c, float t){
  return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);
}

void main(){
  vec2 f=gl_FragCoord.xy/uDpr;
  vec2 c=(floor(f/uCell)+.5)*uCell, p=(f-c)/uCell;
  float aa=.75/(uCell*uDpr);
  vec3 col=vec3(.043,.047,.039);

  vec4 A=texture2D(uA,c/uRes), B=texture2D(uB,c/uRes);
  float a=shade(A,c,vec3(-.35,.8,.55)), b=shade(B,c,vec3(.45,.8,.5));
  float ra=sqrt(clamp(a,0.,1.))*.52, rb=sqrt(clamp(b,0.,1.))*.47;
  vec3 warm=ramp(vec3(.62,.02,.36),vec3(1.,.42,.2),vec3(1.,.93,.62),clamp(a,0.,1.));
  vec3 cool=ramp(vec3(.1,.14,.62),vec3(.07,.69,.94),vec3(.9,.98,1.),clamp(b,0.,1.));
  col=mix(col,warm,smoothstep(ra+aa,ra-aa,length(p))*step(.02,a));
  col=mix(col,cool,smoothstep(rb+aa,rb-aa,max(abs(p.x),abs(p.y)))*step(.02,b));

  vec2 d=c-uHit;
  float r=length(d), an=atan(d.y,d.x), u=uRes.x<uRes.y?uRes.x*.48:uRes.x*.24;
  for(int i=0;i<3;i++){
    float k=float(i), ray=pow(abs(cos(an*4.+k*.5+uTime*.25)),7.);
    float reach=u*uSpark*(.18+.82*ray)*(1.-.14*k);
    float v=uSpark*smoothstep(reach,reach*.15,r);
    float rr=sqrt(clamp(v,0.,1.))*.5;
    vec3 ink=i==0?vec3(.07,.69,.94):i==1?vec3(.93,.05,.5):vec3(1.,.9,.35);
    col=mix(col,max(col,ink),smoothstep(rr+aa,rr-aa,length(p+vec2(k-1.,0.)*.12))*step(.01,v));
  }

  if(uFill>0.){
    float m=length(max(uHit,uRes-uHit)), g=uCell*2.2;
    vec2 q=mat2(.7071,-.7071,.7071,.7071)*(f-uHit)/g, o=floor(q)+.5;
    float ink=0.;
    for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){
      vec2 s=o+vec2(i,j);
      float rad=clamp((uFill*1.5-length(s)*g/m)*2.6,0.,1.)*.8;
      ink=max(ink,smoothstep(rad+.05,rad-.05,length(q-s))*step(.01,rad));
    }
    col=mix(col,vec3(.808,.894,.624),ink);
  }
  gl_FragColor=vec4(col,1.);
}`;

const FINGERS = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const bonesFor = (f: string) =>
  f === 'thumb'
    ? ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']
    : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map((s) => `${f}-${s}`);

const POSE_A = [
  [[.1, .3, .3], [0, .1, .15]],
  [[.75, .9, .5], [.02, .2, .12]],
  [[.95, 1.1, .6], [.42, .5, .3]],
  [[1.05, 1.15, .6], [.62, .62, .35]],
  [[1, 1.1, .6], [.6, .6, .35]],
];
const POSE_B = [
  [[.1, .4, .4], [.05, .3, .3]],
  [[.9, 1, .6], [-.05, .08, .05]],
  [[1.1, 1.2, .7], [.75, .85, .5]],
  [[1.2, 1.25, .7], [.95, 1, .55]],
  [[1.2, 1.25, .7], [1, 1, .55]],
];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export default function ReachAndFinaleSection({ motionPaused }: ReachAndFinaleSectionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const heading = headRef.current;
    if (!wrap || !canvas || !heading) return;

    let disposed = false;
    let cleanupFn = () => {};

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        io.disconnect();

        (async () => {
          const reduced = motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const glbBuf = await fetch('/hand/hand.glb').then((r) => r.arrayBuffer());
          if (disposed) return;

          let renderer: THREE.WebGLRenderer;
          try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
          } catch {
            return;
          }
          renderer.setClearColor(0, 0);
          renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

          const matSmooth = new THREE.MeshNormalMaterial();
          const matFlat = new THREE.MeshNormalMaterial({ flatShading: true });
          const disposables: { dispose: () => void }[] = [matSmooth, matFlat, renderer];
          const loader = new GLTFLoader();

          const buildHand = async (pose: number[][][], isHuman: boolean) => {
            const gltf = await loader.parseAsync(glbBuf.slice(0), '');
            const root = gltf.scene;
            root.updateMatrixWorld(true);
            const getObj = (n: string) => root.getObjectByName(n)!;
            const getPos = (n: string) => getObj(n).getWorldPosition(new THREE.Vector3());

            const dir = getPos('middle-finger-phalanx-proximal').sub(getPos('wrist')).normalize();
            const side = getPos('index-finger-phalanx-proximal').sub(getPos('pinky-finger-phalanx-proximal'));
            side.addScaledVector(dir, -side.dot(dir)).normalize();
            const normal = new THREE.Vector3().crossVectors(dir, side);

            for (const f of FINGERS) {
              let parent = getObj('wrist');
              for (const bName of bonesFor(f)) {
                const child = getObj(bName);
                parent.attach(child);
                parent = child;
              }
            }

            const wrist = getObj('wrist');
            const addMesh = (p: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
              const m = new THREE.Mesh(geo, mat);
              m.position.set(x, y, z);
              m.frustumCulled = false;
              p.add(m);
              disposables.push(geo);
            };

            root.traverse((obj) => {
              if (obj instanceof THREE.SkinnedMesh) {
                obj.frustumCulled = false;
                obj.material = matSmooth;
                obj.visible = isHuman;
                disposables.push(obj.geometry);
              }
            });

            if (isHuman) {
              const arm = new THREE.CylinderGeometry(.044, .026, .6, 28, 1);
              arm.rotateX(Math.PI / 2);
              arm.scale(1, .78, 1);
              addMesh(wrist, arm, matSmooth, 0, -.002, .29);
            } else {
              const widths = [.021, .019, .02, .019, .016];
              FINGERS.forEach((f, fIdx) => {
                const bs = bonesFor(f).slice(+!!fIdx);
                bs.slice(0, -1).forEach((bName, bIdx) => {
                  const bone = getObj(bName);
                  const len = getObj(bs[bIdx + 1]).position.length() + .006 * (bIdx === bs.length - 2 ? 1 : 0);
                  const w = widths[fIdx] * (1 - .09 * bIdx);
                  addMesh(bone, new THREE.BoxGeometry(w, w, .76 * len), matFlat, 0, 0, -.53 * len);
                  addMesh(bone, new THREE.SphereGeometry(.42 * w, 10, 8), matSmooth, 0, 0, 0);
                });
              });
              addMesh(wrist, new THREE.BoxGeometry(.078, .026, .05), matFlat, 0, 0, -.07);
              addMesh(wrist, new THREE.BoxGeometry(.062, .03, .034), matFlat, 0, 0, -.022);
              addMesh(wrist, new THREE.CylinderGeometry(.02, .02, .05, 16).rotateZ(Math.PI / 2), matSmooth, 0, 0, .008);
              [.062, .145, .228, .311, .394, .477].forEach((z, idx) =>
                addMesh(wrist, new THREE.BoxGeometry(.056 + .005 * idx, .046 + .004 * idx, .074), matFlat, 0, 0, z)
              );
            }

            const joints = FINGERS.map((f, fIdx) =>
              bonesFor(f)
                .slice(+!!fIdx, -1)
                .map((bName) => {
                  const o = getObj(bName);
                  return { o, home: o.quaternion.clone() };
                })
            );

            const align = new THREE.Group();
            const tiltGrp = new THREE.Group();
            align.add(root);
            align.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir.negate(), normal, side)).invert();
            tiltGrp.add(align);

            const scene = new THREE.Scene();
            const wrapGrp = new THREE.Group();
            wrapGrp.add(tiltGrp);
            scene.add(wrapGrp);

            const qTmp = new THREE.Quaternion();
            const xAxis = new THREE.Vector3(1, 0, 0);
            const tipPos = new THREE.Vector3();

            return {
              scene,
              set(x: number, y: number, scale: number, openAmt: number, roll: number, pitch: number) {
                joints.forEach((fJoints, fIdx) =>
                  fJoints.forEach((j, jIdx) => {
                    const ang = pose[fIdx][0][jIdx] + (pose[fIdx][1][jIdx] - pose[fIdx][0][jIdx]) * openAmt;
                    j.o.quaternion.copy(j.home).multiply(qTmp.setFromAxisAngle(xAxis, -ang));
                  })
                );
                wrapGrp.scale.set(isHuman ? -scale : scale, scale, scale);
                wrapGrp.rotation.z = isHuman ? roll : -roll;
                tiltGrp.rotation.x = pitch;
                wrapGrp.position.set(0, 0, 0);
                wrapGrp.updateMatrixWorld(true);
                getObj('index-finger-tip').getWorldPosition(tipPos);
                wrapGrp.position.set(x - tipPos.x, y - tipPos.y, -tipPos.z);
              },
            };
          };

          const [handA, handB] = await Promise.all([buildHand(POSE_A, true), buildHand(POSE_B, false)]);
          if (disposed) {
            disposables.forEach((d) => d.dispose());
            return;
          }

          const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
          const rtA = new THREE.WebGLRenderTarget(4, 4, rtOpts);
          const rtB = new THREE.WebGLRenderTarget(4, 4, rtOpts);
          const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 8000);
          cam.position.z = 4000;

          const uniforms = {
            uA: { value: rtA.texture },
            uB: { value: rtB.texture },
            uRes: { value: new THREE.Vector2() },
            uHit: { value: new THREE.Vector2() },
            uDpr: { value: 1 },
            uCell: { value: 8 },
            uGlow: { value: 0 },
            uSpark: { value: 0 },
            uFill: { value: 0 },
            uTime: { value: 0 },
          };

          const postMat = new THREE.ShaderMaterial({
            uniforms,
            depthTest: false,
            vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
            fragmentShader: FRAG_REACH,
          });
          const quadGeo = new THREE.PlaneGeometry(2, 2);
          const quad = new THREE.Mesh(quadGeo, postMat);
          quad.frustumCulled = false;
          const postScene = new THREE.Scene();
          postScene.add(quad);
          disposables.push(rtA, rtB, postMat, quadGeo);

          let W = 1, H = 1, portrait = false, raf = 0, vis = false, tSmooth = -1;
          let mx = 0, my = 0, sx = 0, sy = 0;

          const draw = (now: number) => {
            const rect = wrap.getBoundingClientRect();
            const raw = reduced ? .46 : clamp(-rect.top / Math.max(1, rect.height - 2 * H));
            tSmooth = tSmooth < 0 ? raw : tSmooth + (raw - tSmooth) * .12;
            sx += (mx - sx) * .06;
            sy += (my - sy) * .06;

            const sec = reduced ? 0 : now / 1000;
            const g = ramp(tSmooth, 0, .55);
            const h = g * g * (3 - 2 * g);
            const spark = ramp(tSmooth, .53, .62);
            const fill = ramp(tSmooth, .65, .95);
            const hx = 14 * sx;
            const hy = (portrait ? -.13 : H < 500 ? -.17 : -.12) * H + 10 * sy;
            const gap = (1 - h) * W * (portrait ? .46 : .36) + 3;
            const sc = (portrait ? .66 * W : Math.min(.36 * W, .72 * H)) / .19;
            const openAmt = ramp(tSmooth, .12, .52);
            const floatY = (1 - spark) * H * .008;

            handA.set(hx - gap, hy - (1 - h) * H * .1 + Math.sin(.9 * sec) * floatY, sc, openAmt, portrait ? .5 : .2, .55);
            handB.set(hx + gap, hy + (1 - h) * H * .08 + Math.sin(.7 * sec + 2) * floatY, sc, openAmt, portrait ? -.42 : -.12, .5);

            renderer.setRenderTarget(rtA);
            renderer.clear();
            renderer.render(handA.scene, cam);
            renderer.setRenderTarget(rtB);
            renderer.clear();
            renderer.render(handB.scene, cam);
            renderer.setRenderTarget(null);

            uniforms.uHit.value.set(W / 2 + hx, H / 2 + hy);
            uniforms.uGlow.value = .7 * h + .8 * spark;
            uniforms.uSpark.value = Math.pow(h, 6) * .12 + spark * (.88 + .06 * Math.sin(5 * sec));
            uniforms.uFill.value = fill;
            uniforms.uTime.value = sec;
            renderer.render(postScene, cam);

            heading.style.opacity = String(1 - ramp(tSmooth, .7, .8));
            heading.dataset.met = String(tSmooth > .3);
          };

          const tick = (now: number) => {
            raf = vis ? requestAnimationFrame(tick) : 0;
            draw(now);
          };

          const onPointerMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            mx = (e.clientX / Math.max(1, W)) * 2 - 1;
            my = 1 - (e.clientY / Math.max(1, H)) * 2;
          };

          const visIo = new IntersectionObserver((ents) => {
            vis = ents[ents.length - 1].isIntersecting;
            if (vis && !raf && !reduced) raf = requestAnimationFrame(tick);
          });

          const ro = new ResizeObserver(() => {
            W = canvas.clientWidth;
            H = canvas.clientHeight;
            portrait = W / Math.max(1, H) < .9;
            const dpr = Math.min(devicePixelRatio, 2);
            renderer.setPixelRatio(dpr);
            renderer.setSize(W, H, false);
            const cell = clamp(W / 150, 4.5, 11);
            rtA.setSize(Math.ceil((W / cell) * 2), Math.ceil((H / cell) * 2));
            rtB.setSize(Math.ceil((W / cell) * 2), Math.ceil((H / cell) * 2));
            cam.left = -W / 2;
            cam.right = W / 2;
            cam.top = H / 2;
            cam.bottom = -H / 2;
            cam.updateProjectionMatrix();
            uniforms.uRes.value.set(W, H);
            uniforms.uDpr.value = dpr;
            uniforms.uCell.value = cell;
            if (reduced) draw(0);
          });

          ro.observe(canvas);
          visIo.observe(wrap);
          wrap.addEventListener('pointermove', onPointerMove);

          cleanupFn = () => {
            cancelAnimationFrame(raf);
            vis = false;
            visIo.disconnect();
            ro.disconnect();
            wrap.removeEventListener('pointermove', onPointerMove);
            disposables.forEach((d) => d.dispose());
          };
        })();
      },
      { rootMargin: '100% 0px' }
    );

    io.observe(wrap);

    return () => {
      disposed = true;
      io.disconnect();
      cleanupFn();
    };
  }, [motionPaused]);

  return (
    <>
      <div ref={wrapRef} className="reach">
        <div className="reach-stage">
          <canvas ref={canvasRef} aria-hidden="true" />
          <h2 ref={headRef}>
            <span>You bring the problem.</span> <span>I write the software.</span>
          </h2>
        </div>
      </div>

      <div className="spill" data-tone="accent">
        <section className="finale" id="contact" data-dots="hills">
          <div className="shell" data-reveal="true">
            <h2>
              Got an idea?
              <br />
              <em>Let’s build it.</em>
            </h2>
            <span className="magnet-area">
              <a className="button" data-magnet="true" href="mailto:sujonofficial3090@gmail.com">
                Say hello <Mail size={18} className="icon" />
              </a>
            </span>
            <ul>
              <li>
                <a href="mailto:sujonofficial3090@gmail.com">
                  <Mail size={18} className="icon" />
                  sujonofficial3090@gmail.com
                </a>
              </li>
              <li>
                <a href="https://wa.me/8801942843090" target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={18} className="icon" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a href="https://sujon-portfolio.vercel.app" target="_blank" rel="noopener noreferrer">
                  <Github size={18} className="icon" />
                  Portfolio
                </a>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
