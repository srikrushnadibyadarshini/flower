import React, { useState, useEffect, useRef } from 'react';
import RoseCanvas from './components/RoseCanvas';
import OpeningScreen from './components/OpeningScreen';
import PoeticTypography from './components/PoeticTypography';
import AudioVisualizer from './components/AudioVisualizer';
import ControlsOverlay from './components/ControlsOverlay';
import './index.css';

export default function App() {
  const [isEntered, setIsEntered] = useState(false);
  const [bloomProgress, setBloomProgress] = useState(0.0);
  const [dissolveProgress, setDissolveProgress] = useState(0.0);
  const [colorTheme, setColorTheme] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [bloomIntensity, setBloomIntensity] = useState(0.5);
  const [isDissolving, setIsDissolving] = useState(false);
  const [isBlooming, setIsBlooming] = useState(false);

  const bloomAnimRef = useRef(null);

  // Smooth bloom animation helper
  const animateBloom = (startVal, endVal, durationMs, onComplete) => {
    if (bloomAnimRef.current) cancelAnimationFrame(bloomAnimRef.current);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / durationMs, 1.0);
      // Cinematic smooth easing
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const currentVal = startVal + (endVal - startVal) * eased;
      setBloomProgress(currentVal);

      if (t < 1.0) {
        bloomAnimRef.current = requestAnimationFrame(step);
      } else {
        if (onComplete) onComplete();
      }
    };
    bloomAnimRef.current = requestAnimationFrame(step);
  };

  // Smooth dissolve animation helper
  const animateDissolve = (startVal, endVal, durationMs, onComplete) => {
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / durationMs, 1.0);
      const eased = t * t * (3 - 2 * t); // smoothstep
      const currentVal = startVal + (endVal - startVal) * eased;
      setDissolveProgress(currentVal);

      if (t < 1.0) {
        requestAnimationFrame(step);
      } else {
        if (onComplete) onComplete();
      }
    };
    requestAnimationFrame(step);
  };

  // 1. Initial Bloom on entering the experience
  const handleEnterExperience = () => {
    setIsEntered(true);
    setIsBlooming(true);
    // Slight pause before petals begin their grand unfolding
    setTimeout(() => {
      animateBloom(0.0, 1.0, 4200, () => {
        setIsBlooming(false);
      });
    }, 700);
  };

  // 2. Trigger Rebloom from Bud to Full Flower
  const handleTriggerRebloom = () => {
    if (isBlooming || isDissolving) return;
    setIsBlooming(true);
    setDissolveProgress(0);
    setBloomProgress(0);
    setTimeout(() => {
      animateBloom(0.0, 1.0, 3800, () => {
        setIsBlooming(false);
      });
    }, 200);
  };

  // 3. Trigger Dissolve into Stardust and Reform
  const handleTriggerDissolve = () => {
    if (isDissolving || isBlooming) return;
    setIsDissolving(true);

    // Phase 1: Explode into cosmic stardust (2.2s)
    animateDissolve(0.0, 1.0, 2200, () => {
      // Phase 2: Pause in stardust void (0.8s)
      setTimeout(() => {
        // Reset bloom to 0 while dissolved
        setBloomProgress(0.0);
        // Phase 3: Pull particles back from stardust into bud (2.0s)
        animateDissolve(1.0, 0.0, 2000, () => {
          // Phase 4: Unfurl into full bloom petal by petal (3.8s)
          setIsBlooming(true);
          animateBloom(0.0, 1.0, 3800, () => {
            setIsBlooming(false);
            setIsDissolving(false);
          });
        });
      }, 800);
    });
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* Background ambient lighting vignette */}
      <div className="background-glow" />

      {/* 3D Particle Rose Canvas */}
      <RoseCanvas
        bloomProgress={bloomProgress}
        dissolveProgress={dissolveProgress}
        colorTheme={colorTheme}
        autoRotate={autoRotate}
        isEntered={isEntered}
        bloomIntensity={bloomIntensity}
      />

      {/* Opening Intro Experience Screen */}
      <OpeningScreen onEnter={handleEnterExperience} isEntered={isEntered} />

      {/* Persistent Audio Visualizer & Music Controller */}
      <AudioVisualizer isEntered={isEntered} />

      {/* Poetic Message Typography below Rose */}
      <PoeticTypography isEntered={isEntered} />

      {/* Visual & Animation Controls Overlay */}
      {isEntered && (
        <ControlsOverlay
          bloomProgress={bloomProgress}
          setBloomProgress={setBloomProgress}
          dissolveProgress={dissolveProgress}
          setDissolveProgress={setDissolveProgress}
          colorTheme={colorTheme}
          setColorTheme={setColorTheme}
          autoRotate={autoRotate}
          setAutoRotate={setAutoRotate}
          bloomIntensity={bloomIntensity}
          setBloomIntensity={setBloomIntensity}
          onTriggerRebloom={handleTriggerRebloom}
          onTriggerDissolve={handleTriggerDissolve}
          isDissolving={isDissolving}
          isBlooming={isBlooming}
        />
      )}
    </div>
  );
}
