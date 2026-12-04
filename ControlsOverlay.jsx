import React, { useState } from 'react';
import {
  RotateCcw,
  Sparkles,
  Palette,
  Eye,
  Sliders,
  Compass,
  Play,
  Flame
} from 'lucide-react';

export default function ControlsOverlay({
  bloomProgress,
  setBloomProgress,
  dissolveProgress,
  setDissolveProgress,
  colorTheme,
  setColorTheme,
  autoRotate,
  setAutoRotate,
  bloomIntensity,
  setBloomIntensity,
  onTriggerRebloom,
  onTriggerDissolve,
  isDissolving,
  isBlooming
}) {
  const [showSettings, setShowSettings] = useState(false);

  const themes = [
    { id: 0, name: 'Crimson Noir', color: '#ef233c' },
    { id: 1, name: 'Midnight Velvet', color: '#a855f7' },
    { id: 2, name: 'Enchanted Amber', color: '#f59e0b' },
    { id: 3, name: 'Moonlit Frost', color: '#38bdf8' }
  ];

  return (
    <>
      {/* Top Left: Title & Concept Identity */}
      <div
        className="brand-title-box"
        style={{
          position: 'fixed',
          top: '28px',
          left: '28px',
          zIndex: 50,
          pointerEvents: 'none',
          userSelect: 'none'
        }}
      >
        <div
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: '1.25rem',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#ffffff',
            textShadow: '0 0 20px rgba(239, 35, 60, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <span style={{ color: '#ff4d6d' }}>✦</span>
          <span>Bloom in Silence</span>
        </div>
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: '0.68rem',
            letterSpacing: '0.22em',
            color: 'rgba(255, 183, 195, 0.65)',
            marginTop: '4px',
            textTransform: 'uppercase'
          }}
        >
          A 3D Particle Rose Symphony
        </div>
      </div>

      {/* Floating Action Controls - Left Side */}
      <div
        className="controls-box"
        style={{
          position: 'fixed',
          left: '28px',
          bottom: '36px',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        {/* Dissolve & Rebloom Cycle Button */}
        <button
          onClick={onTriggerDissolve}
          disabled={isDissolving}
          style={{
            background: isDissolving
              ? 'rgba(239, 35, 60, 0.35)'
              : 'rgba(20, 6, 12, 0.75)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 77, 109, 0.35)',
            borderRadius: '24px',
            padding: '10px 20px',
            color: '#ffffff',
            fontFamily: "'Cinzel', serif",
            fontSize: '0.78rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            cursor: isDissolving ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5), 0 0 15px rgba(217, 4, 41, 0.2)',
            transition: 'all 0.35s ease'
          }}
          onMouseEnter={(e) => {
            if (!isDissolving) {
              e.currentTarget.style.borderColor = 'rgba(255, 77, 109, 0.85)';
              e.currentTarget.style.boxShadow = '0 0 25px rgba(239, 35, 60, 0.5)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isDissolving) {
              e.currentTarget.style.borderColor = 'rgba(255, 77, 109, 0.35)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.5), 0 0 15px rgba(217, 4, 41, 0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          <Flame size={15} style={{ color: '#ff4d6d' }} />
          <span>{isDissolving ? 'Dissolving into Stardust...' : 'Dissolve & Rebloom'}</span>
        </button>

        {/* Replay Bloom Button */}
        <button
          onClick={onTriggerRebloom}
          disabled={isBlooming}
          style={{
            background: 'rgba(20, 6, 12, 0.75)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '24px',
            padding: '8px 18px',
            color: 'rgba(255, 255, 255, 0.85)',
            fontFamily: "'Cinzel', serif",
            fontSize: '0.74rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: isBlooming ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)',
            transition: 'all 0.35s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 200, 210, 0.6)';
            e.currentTarget.style.color = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.85)';
          }}
        >
          <RotateCcw size={13} style={{ color: '#ffb703' }} />
          <span>Rebloom Rose</span>
        </button>

        {/* Toggle Settings Panel */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          style={{
            background: showSettings ? 'rgba(255, 77, 109, 0.25)' : 'rgba(20, 6, 12, 0.75)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '24px',
            padding: '8px 18px',
            color: 'rgba(255, 255, 255, 0.85)',
            fontFamily: "'Cinzel', serif",
            fontSize: '0.74rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.35s ease'
          }}
        >
          <Sliders size={13} />
          <span>{showSettings ? 'Hide Adjustments' : 'Visual Controls'}</span>
        </button>
      </div>

      {/* Slide-out Customization Panel */}
      {showSettings && (
        <div
          style={{
            position: 'fixed',
            left: '28px',
            bottom: '215px',
            zIndex: 55,
            width: '280px',
            maxHeight: 'calc(100vh - 250px)',
            overflowY: 'auto',
            background: 'rgba(12, 3, 7, 0.92)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 77, 109, 0.25)',
            borderRadius: '20px',
            padding: '20px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.7), 0 0 25px rgba(217, 4, 41, 0.15)',
            color: '#f8f9fa',
            fontFamily: "'Montserrat', sans-serif"
          }}
        >
          <div
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '0.8rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#ff758f',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>Atmosphere & Color</span>
            <Sparkles size={14} />
          </div>

          {/* Color Themes */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>
              Color Resonance
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {themes.map((th) => (
                <button
                  key={th.id}
                  onClick={() => setColorTheme(th.id)}
                  style={{
                    background: colorTheme === th.id ? 'rgba(255, 77, 109, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${colorTheme === th.id ? th.color : 'rgba(255, 255, 255, 0.12)'}`,
                    borderRadius: '12px',
                    padding: '8px 6px',
                    color: colorTheme === th.id ? '#ffffff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.68rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: th.color,
                      boxShadow: `0 0 8px ${th.color}`
                    }}
                  />
                  <span>{th.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bloom Manual Scrubber */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)', marginBottom: '6px' }}>
              <span>Petal Unfurling</span>
              <span style={{ color: '#ff758f' }}>{Math.round(bloomProgress * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={bloomProgress}
              onChange={(e) => setBloomProgress(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#ef233c', cursor: 'pointer' }}
            />
          </div>

          {/* Bloom Glow Intensity */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)', marginBottom: '6px' }}>
              <span>Ethereal Glow</span>
              <span style={{ color: '#ffb703' }}>{bloomIntensity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.5"
              step="0.1"
              value={bloomIntensity}
              onChange={(e) => setBloomIntensity(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#ffb703', cursor: 'pointer' }}
            />
          </div>

          {/* Auto Rotation Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px' }}>
            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)' }}>
              Cinematic Rotation
            </span>
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              style={{
                background: autoRotate ? 'rgba(239, 35, 60, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '4px 12px',
                color: '#ffffff',
                fontSize: '0.68rem',
                cursor: 'pointer'
              }}
            >
              {autoRotate ? 'ON' : 'PAUSED'}
            </button>
          </div>
        </div>
      )}

      {/* Orbit Tip Hint */}
      <div
        style={{
          position: 'fixed',
          right: '28px',
          bottom: '28px',
          zIndex: 40,
          pointerEvents: 'none',
          fontFamily: "'Montserrat', sans-serif",
          fontSize: '0.65rem',
          letterSpacing: '0.12em',
          color: 'rgba(255, 255, 255, 0.35)',
          textTransform: 'uppercase'
        }}
      >
        Drag to Orbit &bull; Scroll to Zoom &bull; Cursor Parallax
      </div>
    </>
  );
}
