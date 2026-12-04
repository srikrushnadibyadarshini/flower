import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { generateRoseParticles } from '../three/RoseGeometry';
import { roseVertexShader, roseFragmentShader } from '../three/RoseShaders';
import { soundEngine } from '../audio/soundtrack';

export default function RoseCanvas({
  bloomProgress,
  dissolveProgress,
  colorTheme = 0,
  autoRotate = true,
  isEntered = false,
  bloomIntensity = 1.35
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const composerRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const materialRef = useRef(null);
  const bloomPassRef = useRef(null);
  const roseGroupRef = useRef(null);

  // Smooth mouse coordinates for parallax
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Background
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    // Opaque deep velvet black background for cinematic bloom contrast
    scene.background = new THREE.Color(0x030103);
    scene.fog = new THREE.FogExp2(0x030103, 0.045);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    // Initial camera position for opening experience
    camera.position.set(0, 0.85, 9.5);
    cameraRef.current = camera;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    renderer.setClearColor(0x030103, 1.0);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.65;
    controls.enableZoom = true;
    controls.minDistance = 2.2;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.35; // Don't flip below ground
    controls.minPolarAngle = 0.2;
    controls.target.set(0, 0.2, 0);
    controlsRef.current = controls;

    // 5. Postprocessing (Cinematic Unreal Bloom)
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      bloomIntensity,  // strength
      0.55,            // radius
      0.28             // threshold (keeps background pure pitch black)
    );
    composer.addPass(bloomPass);
    bloomPassRef.current = bloomPass;

    const outputPass = new OutputPass();
    composer.addPass(outputPass);
    composerRef.current = composer;

    // 6. Rose Particle System
    const roseGroup = new THREE.Group();
    scene.add(roseGroup);
    roseGroupRef.current = roseGroup;

    const geometry = generateRoseParticles();
    const uniforms = {
      uTime: { value: 0 },
      uBloomProgress: { value: bloomProgress },
      uDissolveProgress: { value: dissolveProgress },
      uAudioBass: { value: 0 },
      uAudioTreble: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorTheme: { value: colorTheme },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: roseVertexShader,
      fragmentShader: roseFragmentShader,
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    materialRef.current = material;

    const particleMesh = new THREE.Points(geometry, material);
    particleMesh.rotation.y = 0.4;
    roseGroup.add(particleMesh);

    // Subtle atmospheric ambient lighting in 3D
    const redLight = new THREE.PointLight(0xff1e38, 2.5, 8.0);
    redLight.position.set(0, 1.5, 1.0);
    scene.add(redLight);

    const amberLight = new THREE.PointLight(0xffb703, 1.2, 7.0);
    amberLight.position.set(-2.0, -1.0, 1.5);
    scene.add(amberLight);

    // 7. Mouse Event Listeners for Parallax
    const onMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
    };
    window.addEventListener('mousemove', onMouseMove);

    // 8. Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      if (materialRef.current) {
        materialRef.current.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
      }
    };
    window.addEventListener('resize', onResize);

    // 9. Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Audio analysis update
      const audioData = soundEngine.update();

      // Smooth mouse parallax interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // Update uniforms
      if (materialRef.current) {
        materialRef.current.uniforms.uTime.value = elapsedTime;
        materialRef.current.uniforms.uAudioBass.value = audioData.bass;
        materialRef.current.uniforms.uAudioTreble.value = audioData.treble;
        materialRef.current.uniforms.uMouse.value.set(
          mouseRef.current.x,
          mouseRef.current.y
        );
      }

      // Dynamic light pulsation with audio
      redLight.intensity = 2.0 + audioData.bass * 2.5;

      // Slow cinematic auto-rotation
      if (autoRotate && roseGroupRef.current) {
        roseGroupRef.current.rotation.y += 0.0035 + audioData.energy * 0.003;
      }

      controls.update();
      composer.render();
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      composer.dispose();
    };
  }, []);

  // Update uniforms when props change
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uBloomProgress.value = bloomProgress;
      materialRef.current.uniforms.uDissolveProgress.value = dissolveProgress;
      materialRef.current.uniforms.uColorTheme.value = colorTheme;
    }
  }, [bloomProgress, dissolveProgress, colorTheme]);

  // Update bloom intensity
  useEffect(() => {
    if (bloomPassRef.current) {
      bloomPassRef.current.strength = bloomIntensity;
    }
  }, [bloomIntensity]);

  // Smooth camera zoom on Enter Experience
  useEffect(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const targetZ = isEntered ? 6.2 : 9.5;
    const targetY = isEntered ? 0.45 : 0.85;

    let startTime = performance.now();
    const duration = 2400; // 2.4s cinematic glide

    const startZ = camera.position.z;
    const startY = camera.position.y;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animateCamera = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      const eased = easeInOutCubic(progress);

      camera.position.z = startZ + (targetZ - startZ) * eased;
      camera.position.y = startY + (targetY - startY) * eased;

      if (progress < 1.0) {
        requestAnimationFrame(animateCamera);
      }
    };

    requestAnimationFrame(animateCamera);
  }, [isEntered]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1,
        touchAction: 'none'
      }}
    />
  );
}
