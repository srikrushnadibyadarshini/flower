import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, Upload } from 'lucide-react';
import { soundEngine } from '../audio/soundtrack';

export default function AudioVisualizer({ isEntered }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [trackName, setTrackName] = useState('Ethereal Silence (Nocturne in Dm)');
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isEntered) {
      soundEngine.play();
      setIsPlaying(true);
    }
  }, [isEntered]);

  // Audio visualizer canvas animation loop
  useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const render = () => {
      animId = requestAnimationFrame(render);
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!soundEngine.dataArray || !isPlaying) {
        // Subtle resting idle wave
        ctx.fillStyle = 'rgba(255, 77, 109, 0.25)';
        for (let i = 0; i < 18; i++) {
          const x = i * 4;
          const barH = 3 + Math.sin(Date.now() * 0.003 + i * 0.5) * 2;
          ctx.fillRect(x, h - barH, 2.5, barH);
        }
        return;
      }

      const bins = soundEngine.dataArray;
      const barCount = 20;
      const step = Math.floor(bins.length / (barCount * 2));

      for (let i = 0; i < barCount; i++) {
        const val = bins[i * step] || 0;
        const norm = val / 255;
        const barH = Math.max(3, norm * h * 0.95);
        const x = i * 4;

        // Gradient from scarlet to rose-gold
        const grad = ctx.createLinearGradient(0, h - barH, 0, h);
        grad.addColorStop(0, 'rgba(255, 183, 195, 0.9)');
        grad.addColorStop(0.5, 'rgba(239, 35, 60, 0.75)');
        grad.addColorStop(1, 'rgba(168, 15, 38, 0.4)');

        ctx.fillStyle = grad;
        ctx.fillRect(x, h - barH, 2.5, barH);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const togglePlay = () => {
    const playing = soundEngine.toggle();
    setIsPlaying(playing);
  };

  const toggleMute = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    soundEngine.setVolume(val);
    if (isMuted && val > 0) setIsMuted(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const name = soundEngine.loadCustomAudioFile(file);
      setTrackName(name);
      setIsPlaying(true);
    }
  };

  return (
    <div
      className="audio-bar"
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'rgba(15, 4, 8, 0.65)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 183, 195, 0.18)',
        borderRadius: '32px',
        padding: '8px 18px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 15px rgba(217, 4, 41, 0.15)',
        color: '#f8f9fa',
        fontFamily: "'Montserrat', sans-serif"
      }}
    >
      {/* Visualizer Canvas */}
      <canvas
        ref={canvasRef}
        width={80}
        height={22}
        style={{
          width: '80px',
          height: '22px',
          display: 'block'
        }}
      />

      {/* Track Label */}
      <div
        className="track-title-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          maxWidth: '180px',
          overflow: 'hidden'
        }}
      >
        <span
          style={{
            fontSize: '0.68rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#ff758f',
            fontFamily: "'Cinzel', serif"
          }}
        >
          Soundtrack
        </span>
        <span
          style={{
            fontSize: '0.75rem',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
            color: 'rgba(255, 255, 255, 0.85)'
          }}
          title={trackName}
        >
          {trackName}
        </span>
      </div>

      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        style={{
          background: 'rgba(255, 77, 109, 0.15)',
          border: '1px solid rgba(255, 77, 109, 0.35)',
          borderRadius: '50%',
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          cursor: 'pointer',
          outline: 'none',
          transition: 'all 0.25s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 77, 109, 0.4)';
          e.currentTarget.style.transform = 'scale(1.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 77, 109, 0.15)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        title={isPlaying ? 'Pause Music' : 'Play Music'}
      >
        {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '2px' }} />}
      </button>

      {/* Mute Button */}
      <button
        onClick={toggleMute}
        style={{
          background: 'transparent',
          border: 'none',
          color: isMuted ? 'rgba(255, 255, 255, 0.4)' : '#ffb7c5',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center'
        }}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>

      {/* Volume Slider */}
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={isMuted ? 0 : volume}
        onChange={handleVolumeChange}
        style={{
          width: '60px',
          accentColor: '#ef233c',
          cursor: 'pointer'
        }}
        title="Volume"
      />

      {/* Upload Custom Audio File Button */}
      <button
        onClick={() => fileInputRef.current?.click()}
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '20px',
          padding: '4px 10px',
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: '0.68rem',
          letterSpacing: '0.08em',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          transition: 'all 0.25s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 77, 109, 0.25)';
          e.currentTarget.style.color = '#ffffff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
        }}
        title="Upload your own song audio file"
      >
        <Upload size={12} />
        <span>Use My Song</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
    </div>
  );
}
