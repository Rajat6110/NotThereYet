"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Line,
  Mesh,
  QuadraticBezierCurve3,
  ShaderMaterial,
  Vector3,
} from "three";
import {
  latLngToVec3,
  MAX_TILT,
  rotationToFace,
  shortestAngle,
  type GlobePin,
  type GlobePoint,
} from "@/components/globe/geo";

/**
 * The night globe. Continents are ~4,200 dots (public/globe-land.bin),
 * places are lights: Been glows amber with a beam, Next is an open lichen
 * ring. The journey route travels between trips in the order they happened.
 *
 * Everything is a handful of draw calls; the canvas only renders while it
 * is on screen (see Globe.tsx).
 */

const AMBER = new Color("#F2A541");
const LICHEN = new Color("#7FB7A4");
const LAND = new Color("#9db3cc");

export type SceneProps = {
  pins: GlobePin[];
  route: GlobePoint[];
  selectedId: string | null;
  focus: GlobePoint | null;
  interactive: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  stars: boolean;
  zoom: number;
  active: boolean;
  onSelect?: (id: string | null) => void;
  onHover?: (pin: GlobePin | null) => void;
  tooltipRef?: MutableRefObject<HTMLDivElement | null>;
  onReady?: () => void;
};

export default function GlobeScene(props: SceneProps) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, props.zoom], fov: 35, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      onCreated={() => props.onReady?.()}
      aria-hidden
    >
      <Globe {...props} />
      {props.stars && <Stars reducedMotion={props.reducedMotion} />}
    </Canvas>
  );
}

function Globe({
  pins,
  route,
  selectedId,
  focus,
  interactive,
  autoRotate,
  reducedMotion,
  onSelect,
  onHover,
  tooltipRef,
}: SceneProps) {
  const group = useRef<Group>(null);
  const { gl, camera, size } = useThree();

  // Rotation state lives in refs: it changes every frame and must never
  // trigger React renders.
  const initial = focus ? rotationToFace(focus.lat, focus.lng) : { x: 0.35, y: 0 };
  const rot = useRef({ ...initial });
  const target = useRef({ ...initial });
  const velocity = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastInteraction = useRef(0);
  const hoveredRef = useRef<GlobePin | null>(null);

  // Bring the selected place to the front.
  useEffect(() => {
    const pin = pins.find((p) => p.id === selectedId);
    if (!pin) return;
    const face = rotationToFace(pin.lat, pin.lng);
    target.current = {
      x: face.x,
      y: rot.current.y + shortestAngle(rot.current.y, face.y),
    };
    lastInteraction.current = performance.now();
  }, [selectedId, pins]);

  // Drag to turn. Vertical swipes still scroll the page (touch-action: pan-y).
  useEffect(() => {
    if (!interactive) return;
    const el = gl.domElement;
    let lastX = 0;
    let lastY = 0;
    const down = (e: PointerEvent) => {
      dragging.current = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velocity.current = { x: 0, y: 0 };
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const k = 3.2 / Math.max(size.width, 320);
      target.current.y += dx * k;
      target.current.x = clamp(target.current.x + dy * k, -MAX_TILT, MAX_TILT);
      velocity.current = { x: dy * k, y: dx * k };
      lastInteraction.current = performance.now();
    };
    const up = () => {
      dragging.current = false;
      el.style.cursor = hoveredRef.current ? "pointer" : "grab";
    };
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl, interactive, size.width]);

  const tmp = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const idle = performance.now() - lastInteraction.current > 3500;

    if (!dragging.current) {
      // Flick inertia, then a slow drift when nobody is touching it.
      target.current.y += velocity.current.y;
      target.current.x = clamp(target.current.x + velocity.current.x, -MAX_TILT, MAX_TILT);
      velocity.current.x *= 0.92;
      velocity.current.y *= 0.92;
      if (autoRotate && !reducedMotion && idle && !hoveredRef.current) {
        target.current.y += dt * 0.06;
      }
    }

    const ease = reducedMotion ? 1 : 1 - Math.pow(0.0015, dt);
    rot.current.x += (target.current.x - rot.current.x) * ease;
    rot.current.y += (target.current.y - rot.current.y) * ease;
    g.rotation.set(rot.current.x, rot.current.y, 0);

    // Keep the hover label pinned to its place on screen.
    const tip = tooltipRef?.current;
    const hovered = hoveredRef.current;
    if (tip && hovered) {
      tmp.copy(latLngToVec3(hovered.lat, hovered.lng, 1.03)).applyMatrix4(g.matrixWorld).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      tip.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -140%)`;
    }
    void state;
  });

  const hover = (pin: GlobePin | null) => {
    hoveredRef.current = pin;
    onHover?.(pin);
    if (!dragging.current) gl.domElement.style.cursor = pin ? "pointer" : interactive ? "grab" : "default";
  };

  return (
    <group ref={group}>
      <Sphere />
      <LandDots />
      <Atmosphere />
      {route.length > 1 && <Route points={route} reducedMotion={reducedMotion} />}
      {pins.map((pin) => (
        <Pin
          key={pin.id}
          pin={pin}
          selected={pin.id === selectedId}
          reducedMotion={reducedMotion}
          onSelect={interactive ? onSelect : undefined}
          onHover={interactive ? hover : undefined}
        />
      ))}
    </group>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

// ── Body ─────────────────────────────────────────────────────────────

function Sphere() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uBase: { value: new Color("#0d1a2c") }, uRim: { value: new Color("#3d6797") } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uBase;
          uniform vec3 uRim;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 3.0);
            // a soft "moonlight" from the upper left
            float light = 0.55 + 0.45 * max(dot(vNormal, normalize(vec3(-0.5, 0.6, 0.6))), 0.0);
            gl_FragColor = vec4(uBase * light + uRim * rim * 0.7, 1.0);
          }`,
      }),
    []
  );
  return (
    <mesh material={material} renderOrder={0}>
      <sphereGeometry args={[0.995, 64, 64]} />
    </mesh>
  );
}

function Atmosphere() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uColor: { value: new Color("#4f86c6") } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying vec3 vNormal;
          void main() {
            float i = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(uColor, 1.0) * i;
          }`,
      }),
    []
  );
  return (
    <mesh material={material} scale={1.16}>
      <sphereGeometry args={[1, 48, 48]} />
    </mesh>
  );
}

let landCache: Promise<Float32Array> | null = null;
function loadLand(): Promise<Float32Array> {
  landCache ??= fetch("/globe-land.bin")
    .then((r) => r.arrayBuffer())
    .then((buf) => {
      const raw = new Int16Array(buf);
      const out = new Float32Array((raw.length / 2) * 3);
      for (let i = 0; i < raw.length / 2; i++) {
        const v = latLngToVec3(raw[i * 2] / 100, raw[i * 2 + 1] / 100, 1.001);
        out[i * 3] = v.x;
        out[i * 3 + 1] = v.y;
        out[i * 3 + 2] = v.z;
      }
      return out;
    });
  return landCache;
}

function LandDots() {
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);
  const { gl, size } = useThree();

  useEffect(() => {
    let alive = true;
    loadLand()
      .then((positions) => {
        if (!alive) return;
        const g = new BufferGeometry();
        g.setAttribute("position", new BufferAttribute(positions, 3));
        setGeometry(g);
      })
      .catch(() => {
        /* the globe still reads as a globe without its continents */
      });
    return () => {
      alive = false;
    };
  }, []);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: LAND },
          uSize: { value: 3.4 },
          uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
          uScale: { value: 1 },
        },
        vertexShader: /* glsl */ `
          uniform float uSize;
          uniform float uPixelRatio;
          uniform float uScale;
          varying float vFacing;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vec3 n = normalize(normalMatrix * position);
            vFacing = dot(n, normalize(-mv.xyz));
            gl_PointSize = uSize * uPixelRatio * uScale * (3.2 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vFacing;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            if (dot(c, c) > 0.25) discard;
            float a = smoothstep(0.0, 0.55, vFacing);
            gl_FragColor = vec4(uColor, a * 0.85);
          }`,
      }),
    [gl]
  );

  // Dots keep the same size relative to the globe, whatever the canvas size.
  useEffect(() => {
    material.uniforms.uScale.value = Math.min(Math.max(size.height / 820, 0.35), 1.4);
  }, [material, size.height]);

  if (!geometry) return null;
  return <points geometry={geometry} material={material} renderOrder={1} />;
}

// ── Places ───────────────────────────────────────────────────────────

function Pin({
  pin,
  selected,
  reducedMotion,
  onSelect,
  onHover,
}: {
  pin: GlobePin;
  selected: boolean;
  reducedMotion: boolean;
  onSelect?: (id: string | null) => void;
  onHover?: (pin: GlobePin | null) => void;
}) {
  const been = pin.status === "BEEN";
  const position = useMemo(() => latLngToVec3(pin.lat, pin.lng, 1.002), [pin.lat, pin.lng]);
  const halo = useRef<Mesh>(null);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  // Orient flat things (rings, beams) along the surface normal.
  const orient = useMemo(() => {
    const o = new Group();
    o.position.copy(position);
    o.lookAt(position.clone().multiplyScalar(2));
    return o.quaternion.clone();
  }, [position]);

  useFrame(({ clock }) => {
    const h = halo.current;
    if (!h) return;
    const s = selected ? 1.6 : 1;
    if (reducedMotion) {
      h.scale.setScalar(s);
      return;
    }
    const t = (clock.elapsedTime * 0.6 + phase) % 1;
    const pulse = been ? 1 + t * 1.6 : 1 + Math.sin(clock.elapsedTime * 1.8 + phase) * 0.18;
    h.scale.setScalar(pulse * s);
    const m = h.material as { opacity: number };
    m.opacity = been ? (1 - t) * 0.6 : 0.85;
  });

  const handlers = onSelect
    ? {
        onClick: (e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 6) return; // that was a drag, not a click
          e.stopPropagation();
          onSelect(pin.id);
        },
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover?.(pin);
        },
        onPointerOut: () => onHover?.(null),
      }
    : {};

  const color = been ? AMBER : LICHEN;
  return (
    <group position={position} quaternion={orient}>
      {/* generous invisible hit target */}
      <mesh {...handlers} visible={false}>
        <sphereGeometry args={[0.06, 8, 8]} />
      </mesh>
      {been ? (
        <>
          <mesh>
            <circleGeometry args={[selected ? 0.022 : 0.016, 24]} />
            <meshBasicMaterial color={color} side={DoubleSide} />
          </mesh>
          <mesh position={[0, 0, (selected ? 0.16 : 0.1) / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0022, 0.0022, selected ? 0.16 : 0.1, 6, 1, true]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        </>
      ) : (
        <mesh>
          <ringGeometry args={[0.017, 0.024, 32]} />
          <meshBasicMaterial color={color} side={DoubleSide} />
        </mesh>
      )}
      <mesh ref={halo}>
        <ringGeometry args={[0.024, 0.03, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.6}
          side={DoubleSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ── The journey route ────────────────────────────────────────────────

function Route({ points, reducedMotion }: { points: GlobePoint[]; reducedMotion: boolean }) {
  const lines = useMemo(() => {
    const segments: { geometry: BufferGeometry; offset: number }[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = latLngToVec3(points[i].lat, points[i].lng, 1.004);
      const b = latLngToVec3(points[i + 1].lat, points[i + 1].lng, 1.004);
      if (a.distanceTo(b) < 0.01) continue;
      const lift = 1 + a.distanceTo(b) * 0.32;
      const mid = a.clone().add(b).normalize().multiplyScalar(lift);
      const curve = new QuadraticBezierCurve3(a, mid, b);
      const pts = curve.getPoints(80);
      const g = new BufferGeometry().setFromPoints(pts);
      const t = new Float32Array(pts.length);
      for (let k = 0; k < pts.length; k++) t[k] = k / (pts.length - 1);
      g.setAttribute("aT", new BufferAttribute(t, 1));
      segments.push({ geometry: g, offset: i / Math.max(points.length - 1, 1) });
    }
    return segments;
  }, [points]);

  const materials = useMemo(
    () =>
      lines.map(
        ({ offset }) =>
          new ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
            uniforms: {
              uTime: { value: 0 },
              uOffset: { value: offset },
              uColor: { value: AMBER },
              uStatic: { value: reducedMotion ? 1 : 0 },
            },
            vertexShader: /* glsl */ `
              attribute float aT;
              varying float vT;
              void main() {
                vT = aT;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }`,
            fragmentShader: /* glsl */ `
              uniform float uTime;
              uniform float uOffset;
              uniform float uStatic;
              uniform vec3 uColor;
              varying float vT;
              void main() {
                float head = fract(uTime * 0.18 - uOffset);
                float d = head - vT;
                float trail = (d >= 0.0 && d < 0.35) ? (1.0 - d / 0.35) : 0.0;
                float a = mix(0.22 + trail * 0.9, 0.55, uStatic);
                gl_FragColor = vec4(uColor, a);
              }`,
          })
      ),
    [lines, reducedMotion]
  );

  useFrame(({ clock }) => {
    for (const m of materials) m.uniforms.uTime.value = clock.elapsedTime;
  });

  const objects = useMemo(
    () => lines.map((l, i) => new Line(l.geometry, materials[i])),
    [lines, materials]
  );

  return (
    <>
      {objects.map((o, i) => (
        <primitive key={i} object={o} />
      ))}
    </>
  );
}

// ── Stars (hero only) ────────────────────────────────────────────────

function Stars({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<Group>(null);
  const geometry = useMemo(() => {
    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new Vector3().randomDirection().multiplyScalar(9 + Math.random() * 6);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    return g;
  }, []);
  useFrame((_, delta) => {
    if (ref.current && !reducedMotion) ref.current.rotation.y += delta * 0.004;
  });
  return (
    <group ref={ref}>
      <points geometry={geometry}>
        <pointsMaterial color="#c9d6e6" size={0.025} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
      </points>
    </group>
  );
}
