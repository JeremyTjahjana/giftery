"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

export default function KeyScene({
  word = "GIFT",
  color,
  single = false,
}: {
  word?: string;
  color?: string;
  single?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false,
      frame = 0,
      visible = true;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(3.4, 7.4, 10.5);
    camera.lookAt(0, 0, 0);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      el.dataset.fallback = "true";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9faec5, 2));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(-3, 8, 5);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    Object.assign(light.shadow.camera, {
      left: -7,
      right: 7,
      top: 6,
      bottom: -6,
    });
    light.shadow.bias = -0.0005;
    light.shadow.normalBias = 0.025;
    light.shadow.radius = 4;
    scene.add(light);
    const fill = new THREE.DirectionalLight(0xc4d8ff, 1.4);
    fill.position.set(4, 3, -5);
    scene.add(fill);
    const all = new THREE.Group();
    scene.add(all);
    const keys: THREE.Group[] = [];
    const letters = (single ? word.slice(0, 1) : word.slice(0, 7)).split("");
    const shades = [
      "#efa4b8",
      "#ad8ce8",
      "#548eea",
      "#6ac5b1",
      "#f1cb76",
      "#efa4b8",
      "#ad8ce8",
    ];
    const meshes: THREE.Mesh[] = [];
    const make = (
      w: number,
      h: number,
      d: number,
      c: string,
      radius = 0.15,
    ) => {
      const mesh = new THREE.Mesh(
        new RoundedBoxGeometry(w, h, d, 4, radius),
        new THREE.MeshStandardMaterial({
          color: c,
          roughness: 0.32,
          metalness: 0.02,
        }),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      meshes.push(mesh);
      return mesh;
    };
    letters.forEach((_, i) => {
      const assembly = new THREE.Group();
      assembly.position.set(
        (i - (letters.length - 1) / 2) * 1.73,
        0,
        i % 2 === 0 ? -0.07 : 0.07,
      );
      all.add(assembly);
      const shade = color || shades[i];
      const pastel =
        "#" +
        new THREE.Color(shade)
          .lerp(new THREE.Color("#ffffff"), 0.58)
          .getHexString();
      const base = make(1.79, 0.55, 1.8, pastel, 0.22);
      base.position.y = -0.03;
      assembly.add(base);
      if (i % 2 === 0) {
        for (let n = 0; n < 11; n++) {
          const rib = make(0.075, 0.49, 1.79, pastel, 0.032);
          rib.position.set(-0.73 + n * 0.146, -0.04, 0);
          assembly.add(rib);
        }
      }
      const recess = make(1.42, 0.11, 1.43, "#455267", 0.17);
      recess.position.y = 0.28;
      assembly.add(recess);
      const stem = make(0.53, 0.3, 0.53, "#c9d4df", 0.06);
      stem.position.y = 0.37;
      assembly.add(stem);
      const key = new THREE.Group();
      key.position.y = 0.54;
      assembly.add(key);
      keys.push(key);
      const cap = make(1.38, 0.49, 1.38, shade, 0.19);
      key.add(cap);
      const top = make(
        1.11,
        0.035,
        1.1,
        "#" +
          new THREE.Color(shade)
            .lerp(new THREE.Color("#ffffff"), 0.08)
            .getHexString(),
        0.13,
      );
      top.position.y = 0.248;
      key.add(top);
    });
    new FontLoader().load("/fonts/helvetiker_bold.typeface.json", (font) => {
      if (disposed) return;
      letters.forEach((letter, i) => {
        const geometry = new TextGeometry(letter.toUpperCase(), {
          font,
          size: 0.64,
          depth: 0.055,
          curveSegments: 6,
          bevelEnabled: true,
          bevelThickness: 0.009,
          bevelSize: 0.009,
          bevelSegments: 2,
        });
        geometry.computeBoundingBox();
        const box = geometry.boundingBox!;
        geometry.translate(
          -(box.max.x + box.min.x) / 2,
          -(box.max.y + box.min.y) / 2,
          0,
        );
        const text = new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color: "#fffdf5", roughness: 0.4 }),
        );
        text.rotation.x = -Math.PI / 2;
        text.position.y = 0.28;
        text.castShadow = true;
        keys[i].add(text);
        meshes.push(text);
      });
      renderer.render(scene, camera);
    });
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.ShadowMaterial({ opacity: 0.105 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.39;
    floor.receiveShadow = true;
    scene.add(floor);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointerX = 0;
    const move = (e: PointerEvent) => {
      pointerX =
        (e.clientX - el.getBoundingClientRect().left) / el.clientWidth - 0.5;
    };
    const leave = () => {
      pointerX = 0;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const fit = Math.max(1, letters.length / 4) * (single ? 0.55 : 1);
      camera.position.set(3.4 * fit, 7.4 * fit, 10.5 * fit);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersection.observe(el);
    const start = performance.now();
    const animate = () => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const t = (performance.now() - start) / 1000;
      all.rotation.y =
        -0.22 +
        (motion.matches ? 0 : Math.sin(t * 0.4) * 0.08 + pointerX * 0.1);
      all.rotation.z = 0.08;
      all.position.y = motion.matches ? 0 : Math.sin(t * 0.8) * 0.055;
      keys.forEach((key, i) => {
        const phase = (t - i * 0.28 + 10) % 5;
        key.position.y =
          0.54 -
          (!motion.matches && phase < 0.6
            ? Math.sin((phase / 0.6) * Math.PI) * 0.17
            : 0);
      });
      renderer.render(scene, camera);
    };
    animate();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      meshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [word, color, single]);
  return (
    <div
      ref={host}
      className="key-scene"
      role="img"
      aria-label={`Model 3D keycap warna-warni bertuliskan ${word}`}
    >
      <div className="scene-fallback">
        {(single ? word.slice(0, 1) : word).split("").map((letter, i) => (
          <span key={i}>{letter}</span>
        ))}
      </div>
    </div>
  );
}
