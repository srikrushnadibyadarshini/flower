import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function OpeningScreen({ onEnter, isEntered }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  const handleEnterClick = () => {
    setFading(true);
    onEnter();
    setTimeout(() => {
      setVisible(false);
    }, 1800);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: '#030103',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#f8f9fa',
        transition: 'opacity 1.8s cubic-bezier(0.16, 1, 0.3, 1), transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: fading ? 0 : 1,
        transform: fading ? 'scale(1.06)' : 'scale(1)',
        pointerEvents: fading ? 'none' : 'auto',
        overflow: 'hidden'
      }}
    >
      {/* Subtle atmospheric ambient ruby glow in center */}
      <div
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 15, 38, 0.18) 0%, rgba(60, 4, 12, 0.08) 50%, transparent 75%)',
          filter: 'blur(60px)',
          animation: 'pulseGlow 6s ease-in-out infinite alternate',
          pointerEvents: 'none'
        }}
      />

      {/* Decorative Brand Header */}
      <div
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: '0.82rem',
          letterSpacing: '0.45em',
          textTransform: 'uppercase',
          color: 'rgba(255, 183, 195, 0.7)',
          marginBottom: '2.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <span style={{ width: '32px', height: '1px', background: 'rgba(255, 183, 195, 0.3)' }} />
        <Sparkles size={14} style={{ color: '#ff4d6d' }} />
        <span>AN IMMERSIVE 3D EXPERIENCE</span>
        <span style={{ width: '32px', height: '1px', background: 'rgba(255, 183, 195, 0.3)' }} />
      </div>

      {/* Main Quote Title */}
      <h1
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 'clamp(2.6rem, 5.5vw, 4.4rem)',
          fontWeight: 300,
          fontStyle: 'italic',
          letterSpacing: '0.04em',
          textAlign: 'center',
          maxWidth: '820px',
          lineHeight: 1.25,
          color: '#ffffff',
          textShadow: '0 0 40px rgba(239, 35, 60, 0.35), 0 0 80px rgba(239, 35, 60, 0.15)',
          margin: '0 1.5rem 3.5rem 1.5rem',
          userSelect: 'none'
        }}
      >
        "Some things bloom in silence."
      </h1>

      {/* Elegant Enter Experience Button */}
      <button
        onClick={handleEnterClick}
        style={{
          position: 'relative',
          background: 'transparent',
          border: '1px solid rgba(255, 200, 210, 0.35)',
          borderRadius: '40px',
          padding: '16px 44px',
          color: '#f8f9fa',
          fontFamily: "'Cinzel', serif",
          fontSize: '0.92rem',
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          outline: 'none',
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '0 0 25px rgba(217, 4, 41, 0.2), inset 0 0 15px rgba(255, 77, 109, 0.05)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          gap: '14px'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 77, 109, 0.85)';
          e.currentTarget.style.boxShadow = '0 0 45px rgba(239, 35, 60, 0.55), inset 0 0 20px rgba(255, 77, 109, 0.25)';
          e.currentTarget.style.transform = 'translateY(-2px) scale(1.03)';
          e.currentTarget.style.color = '#ffffff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 200, 210, 0.35)';
          e.currentTarget.style.boxShadow = '0 0 25px rgba(217, 4, 41, 0.2), inset 0 0 15px rgba(255, 77, 109, 0.05)';
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.color = '#f8f9fa';
        }}
      >
        <span>Enter the experience</span>
        <span
          style={{
            fontSize: '1.1rem',
            transition: 'transform 0.4s ease',
            color: '#ff4d6d'
          }}
        >
          &rarr;
        </span>
      </button>

      {/* Soft Audio Prompt Footnote */}
      <div
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: '0.75rem',
          letterSpacing: '0.15em',
          color: 'rgba(255, 255, 255, 0.4)',
          marginTop: '2.5rem',
          fontWeight: 300
        }}
      >
        Headphones Recommended &bull; Interactive 3D Audio
      </div>

      <style>{`
        @keyframes pulseGlow {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.15); opacity: 0.95; }
        }
      `}</style>
    </div>
  );
}
