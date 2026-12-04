import React, { useEffect, useState } from 'react';

export default function PoeticTypography({ isEntered }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isEntered) {
      // Delay reveal until rose bloom begins to unfold
      const timer = setTimeout(() => {
        setShow(true);
      }, 1600);
      return () => clearTimeout(timer);
    }
  }, [isEntered]);

  return (
    <div
      className="quote-box"
      style={{
        position: 'fixed',
        bottom: '42px',
        left: '50%',
        zIndex: 20,
        textAlign: 'center',
        pointerEvents: 'none',
        width: '90%',
        maxWidth: '720px',
        opacity: show ? 1 : 0,
        transition: 'opacity 2.2s cubic-bezier(0.16, 1, 0.3, 1), transform 2.2s cubic-bezier(0.16, 1, 0.3, 1)',
        transform: show ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(20px)'
      }}
    >
      <p
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 'clamp(1.25rem, 2.8vw, 1.95rem)',
          fontWeight: 300,
          fontStyle: 'italic',
          letterSpacing: '0.04em',
          lineHeight: 1.5,
          color: 'rgba(255, 255, 255, 0.88)',
          margin: 0,
          textShadow: '0 0 25px rgba(239, 35, 60, 0.3), 0 2px 10px rgba(0, 0, 0, 0.9)'
        }}
      >
        "Even in the darkest silence,
        <br />
        <span
          style={{
            color: '#fff5f7',
            fontWeight: 400,
            textShadow: '0 0 35px rgba(255, 77, 109, 0.55), 0 0 15px rgba(255, 183, 3, 0.3)'
          }}
        >
          something beautiful finds a way to bloom.
        </span>"
      </p>

      {/* Delicate golden accent line */}
      <div
        style={{
          margin: '14px auto 0 auto',
          width: show ? '120px' : '0px',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255, 183, 195, 0.6), transparent)',
          transition: 'width 2.0s cubic-bezier(0.16, 1, 0.3, 1) 0.5s'
        }}
      />
    </div>
  );
}
