"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type SceneProps = { progress: MotionValue<number>; reduced: boolean; onReady: () => void };

function lathe(profile: [number, number][]) {
  return new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 96);
}

function makeTexture(draw: (ctx: CanvasRenderingContext2D) => void, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function drawLabel(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#e4e5da";
  ctx.textAlign = "center";
  ctx.font = "bold 205px Arial, sans-serif";
  ctx.fillText("refill", 512, 208);
  ctx.font = "26px monospace";
  ctx.fillText("DAILY SERIES  /  750 ML", 512, 258);
}

function Bottle({ progress, reduced, onReady }: SceneProps) {
  const group = useRef<THREE.Group>(null);
  const pending = useRef(true);
  const assets = useMemo(() => ({
    shell: lathe([[0, -1.69], [.56, -1.69], [.66, -1.67], [.72, -1.59], [.73, -1.48], [.73, .83], [.72, .97], [.68, 1.1], [.58, 1.22], [.43, 1.33], [.42, 1.44], [0, 1.44]]),
    grip: lathe([[0, -1.74], [.61, -1.74], [.69, -1.72], [.735, -1.65], [.74, -1.4], [.727, -1.36]]),
    cap: lathe([[0, 1.39], [.43, 1.39], [.49, 1.42], [.51, 1.46], [.51, 1.95], [.50, 2.02], [.45, 2.07], [0, 2.08]]),
    label: makeTexture(drawLabel, 1024, 320),
    grain: makeTexture((ctx) => {
      const pixels = ctx.createImageData(256, 256);
      let seed = 84;
      for (let index = 0; index < pixels.data.length; index += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const shade = 125 + (seed >>> 26);
        pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = shade;
        pixels.data[index + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    }, 256, 256),
  }), []);

  useEffect(() => () => Object.values(assets).forEach((asset) => asset.dispose()), [assets]);

  useFrame(({ clock, pointer, camera, viewport }, delta) => {
    if (!group.current) return;
    const orbit = reduced ? 0 : progress.get();
    const time = reduced ? 0 : clock.elapsedTime;
    const ease = 1 - Math.exp(-delta * 5);
    const position = viewport.width < 6.4 ? 0.43 : viewport.width * 0.16;
    const angle = 0.19 + orbit * 2.05;
    camera.position.x = Math.sin(angle) * 7.4;
    camera.position.z = Math.cos(angle) * 7.4;
    camera.position.y = 0.27 + orbit * 0.59;
    camera.lookAt(0, 0, 0);
    const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));
    group.current.position.copy(right.multiplyScalar(position - orbit * 0.13));
    group.current.position.y = -0.12 + Math.sin(time * .85) * .049;
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, .1 + pointer.y * .035, ease);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -.37 + orbit * .24 + pointer.x * .04, ease);
    group.current.scale.setScalar(viewport.width < 6.4 ? .86 : 1.03);
    if (pending.current) {
      pending.current = false;
      onReady();
    }
  });

  return <group ref={group}>
    <mesh geometry={assets.shell}><meshStandardMaterial color="#525651" metalness={.55} roughness={.47} bumpMap={assets.grain} bumpScale={.043} /></mesh>
    <mesh geometry={assets.grip}><meshStandardMaterial color="#242622" roughness={.73} bumpMap={assets.grain} bumpScale={.026} /></mesh>
    <mesh geometry={assets.cap}><meshStandardMaterial color="#30332e" metalness={.43} roughness={.45} /></mesh>
    <mesh position={[0, 1.44, 0]}><cylinderGeometry args={[.514, .514, .055, 80]} /><meshStandardMaterial color="#bcc3b7" metalness={.8} roughness={.27} /></mesh>
    <mesh position={[0, -1.38, 0]}><cylinderGeometry args={[.734, .734, .017, 80]} /><meshStandardMaterial color="#b8c582" metalness={.6} roughness={.45} /></mesh>
    {Array.from({ length: 52 }, (_, index) => {
      const angle = index / 52 * Math.PI * 2;
      return <mesh key={index} rotation-y={angle} position={[Math.sin(angle) * .502, 1.743, Math.cos(angle) * .502]}>
        <boxGeometry args={[.018, .391, .026]} /><meshStandardMaterial color="#3d4138" roughness={.64} metalness={.28} />
      </mesh>;
    })}
    <mesh position={[0, -.20, 0]} rotation-y={-.69}>
      <cylinderGeometry args={[.734, .734, .6, 35, 1, true, 0, 1.38]} />
      <meshBasicMaterial map={assets.label} transparent alphaTest={.04} />
    </mesh>
    <mesh position={[0, .56, 0]} rotation-y={1.28}>
      <cylinderGeometry args={[.732, .732, .25, 10, 1, true, 0, .115]} />
      <meshStandardMaterial color="#e2e8d6" emissive="#d8e2c5" emissiveIntensity={.64} roughness={.29} />
    </mesh>
  </group>;
}

function Dust({ reduced }: { reduced: boolean }) {
  const cloud = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    let seed = 3129;
    return Float32Array.from({ length: 330 }, (_, index) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed / 4294967296 - .5) * (index % 3 === 0 ? 18 : 10);
    });
  }, []);
  useFrame(({ clock }) => {
    if (cloud.current && !reduced) {
      cloud.current.position.y = Math.sin(clock.elapsedTime * .24) * .35;
      cloud.current.rotation.z = clock.elapsedTime * .012;
    }
  });
  return <points ref={cloud}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color="#e6e8da" size={.028} transparent opacity={.52} depthWrite={false} />
  </points>;
}

export default function BottleScene(props: SceneProps) {
  return <Canvas camera={{ fov: 38, position: [0, .3, 7.4], near: .1, far: 40 }} dpr={[1, 1.65]} gl={{ alpha: true, antialias: true }}>
    <hemisphereLight color="#eef2e3" groundColor="#44483f" intensity={1.33} />
    <directionalLight position={[-4, 2, 3]} color="#f4f5eb" intensity={3.3} />
    <directionalLight position={[3, 0, -3]} color="#dcff66" intensity={2.85} />
    <directionalLight position={[2, 4, 2]} color="#e0eaf2" intensity={1.2} />
    <Bottle {...props} />
    <Dust reduced={props.reduced} />
  </Canvas>;
}
