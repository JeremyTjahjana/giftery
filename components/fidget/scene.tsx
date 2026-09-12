"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Model, ViewSettings } from "@/lib/fidget/types";

export type SceneHandle = { reset: () => void; zoom: (amount: number) => void; png: () => Promise<Blob | null> };
type Props = { model: Model | null; colors: Record<string, string>; view: ViewSettings; onPick: (id: string) => void };
type Runtime = { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls; product: THREE.Group; grid: THREE.Mesh; reference: THREE.Group; render: () => void; reset: () => void; size: number; framed: boolean };

function dispose(group: THREE.Object3D) {
  group.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const materials = Array.isArray(o.material) ? o.material : [o.material]; materials.forEach(m => m.dispose()); } });
}

export const FidgetScene = forwardRef<SceneHandle, Props>(function FidgetScene({ model, colors, view, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef<Runtime | null>(null);
  const pick = useRef(onPick);
  const [error, setError] = useState("");
  useEffect(() => { pick.current = onPick; }, [onPick]);
  useImperativeHandle(ref, () => ({
    reset: () => live.current?.reset(),
    zoom: (amount) => { const r = live.current; if (!r) return; r.camera.position.sub(r.controls.target).multiplyScalar(amount).add(r.controls.target); r.controls.update(); r.render(); },
    png: async () => { const r = live.current; if (!r) return null; r.render(); return new Promise(resolve => r.renderer.domElement.toBlob(resolve, "image/png")); },
  }), []);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); }
    catch { setError("Preview 3D membutuhkan WebGL. Aktifkan akselerasi grafis di browser."); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor("#f4f1ea");
    renderer.localClippingEnabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-label", "Model clicker 3D. Geser untuk memutar, gulir untuk zoom, klik bagian untuk memilih warna.");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.minDistance = 25; controls.maxDistance = 650;
    controls.maxPolarAngle = Math.PI * .95;
    controls.enableDamping = false;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa6a4b4, 2.8));
    const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(-60, 100, 60); scene.add(key);
    const fill = new THREE.DirectionalLight(0xcad9ff, 1.3); fill.position.set(70, 30, -50); scene.add(fill);
    const product = new THREE.Group(); product.rotation.x = -Math.PI / 2; scene.add(product);
    const reference = new THREE.Group(); reference.rotation.x = -Math.PI/2; scene.add(reference);
    const addBox = (size: number[], at: number[], color: string) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...size as [number,number,number]), new THREE.MeshStandardMaterial({color,roughness:.45}));
      m.position.set(...at as [number,number,number]); reference.add(m);
    };
    addBox([13.8,13.8,5.4],[0,0,5.8],"#444753");
    addBox([15.6,15.6,1.1],[0,0,8.5],"#c8c5b8");
    addBox([10,10,1.7],[0,0,9.4],"#aaa8a0");
    addBox([4.1,1.2,3.7],[0,0,11.3],"#e7a328"); addBox([1.2,4.1,3.7],[0,0,11.3],"#e7a328");
    // A continuous procedural ground has no finite GridHelper edge at any zoom level.
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(100000,100000), new THREE.ShaderMaterial({
      uniforms: { showGrid: {value:1} },
      vertexShader: `varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec3 world; uniform float showGrid;
        float line(float scale){vec2 p=world.xz/scale;vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.0001));return 1.-min(min(g.x,g.y),1.);}
        void main(){float fade=1.-smoothstep(160.,650.,length(world.xz));float g=max(line(5.)*.22,line(25.)*.34)*fade*showGrid;gl_FragColor=vec4(mix(vec3(.957,.945,.918),vec3(.67,.69,.70),g),1.);}`,
      side: THREE.FrontSide,
    }));
    grid.rotation.x=-Math.PI/2; grid.position.y=-.15; scene.add(grid);
    const render = () => renderer.render(scene, camera);
    const runtime: Runtime = { renderer, scene, camera, controls, product, grid, reference, render, size:56, framed:false, reset: () => {
      product.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(product);
      const center = box.isEmpty()?new THREE.Vector3(0,8,0):box.getCenter(new THREE.Vector3());
      const extent = box.isEmpty()?new THREE.Vector3(56,14,25):box.getSize(new THREE.Vector3());
      const distance = Math.max(extent.x / Math.max(.5,camera.aspect), extent.z, extent.y*1.5)*1.95;
      controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(.1,.68,.85).normalize().multiplyScalar(distance)); controls.update(); render();
    } };
    live.current=runtime;
    const resize = () => { const {width,height}=element.getBoundingClientRect(); if (!width || !height) return; renderer.setSize(width,height); camera.aspect=width/height; camera.updateProjectionMatrix(); runtime.reset(); };
    const observer = new ResizeObserver(resize); observer.observe(element); resize(); runtime.reset();
    controls.addEventListener("change",render);
    let down = [0,0];
    const pointerDown = (e: PointerEvent) => {down=[e.clientX,e.clientY];};
    const pointerUp = (e: PointerEvent) => {
      if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) return;
      const box=renderer.domElement.getBoundingClientRect();
      const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX-box.left)/box.width*2-1,-(e.clientY-box.top)/box.height*2+1),camera);
      const hit = ray.intersectObjects(product.children).find(hit => {
        const material=(hit.object as THREE.Mesh).material as THREE.MeshStandardMaterial;
        return !material.clippingPlanes?.some(plane=>plane.distanceToPoint(hit.point)<0);
      });
      if(hit?.object.userData.id) pick.current(hit.object.userData.id);
    };
    renderer.domElement.addEventListener("pointerdown",pointerDown); renderer.domElement.addEventListener("pointerup",pointerUp);
    return () => {live.current=null; observer.disconnect(); controls.dispose(); dispose(scene); renderer.dispose(); renderer.domElement.removeEventListener("pointerdown",pointerDown);renderer.domElement.removeEventListener("pointerup",pointerUp);renderer.domElement.remove();};
  }, []);

  useEffect(() => {
    const r=live.current; if(!r) return;
    dispose(r.product); r.product.clear();r.reference.visible=false;
    if(model) {
      for(const part of model.parts) {
        const geometry=new THREE.BufferGeometry(); geometry.setAttribute("position",new THREE.BufferAttribute(part.positions,3)); geometry.setIndex(new THREE.BufferAttribute(part.indices,1)); geometry.computeVertexNormals();
        const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:part.color,roughness:.58,metalness:0,flatShading:true}));
        mesh.userData={id:part.id,group:part.group};r.product.add(mesh);
      }
      r.size=Math.max(model.width,model.depth);
      if(!r.framed){r.reset();r.framed=true;}
    }
    r.render();
  },[model]);

  useEffect(() => {
    const r=live.current;if(!r || !model) return;
    const clip=new THREE.Plane(new THREE.Vector3(-1,0,0), model.width*(view.slice/100-.5));
    for(const object of r.product.children) {
      const mesh=object as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
      const part=model.parts.find(p=>p.id===mesh.userData.id)!;
      mesh.material.color.set(colors[part.id] || part.color);
      mesh.material.clippingPlanes=view.mode==="slice"?[clip]:[];
      mesh.material.needsUpdate=true;
      mesh.position.z=part.group==="cap" && view.mode==="apart"?view.separation:0;
    }
    r.reference.visible=view.switch;
    r.reference.position.set(model.switchX,0,-model.switchY);
    (r.grid.material as THREE.ShaderMaterial).uniforms.showGrid.value=view.grid?1:0;
    r.render();
  },[model,colors,view]);
  useEffect(()=>{live.current?.reset();},[view.mode]);
  return <div ref={host} style={{position:"absolute",inset:0,overflow:"hidden"}}>{error && <p role="alert" style={{padding:24}}>{error}</p>}</div>;
});
