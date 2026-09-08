import { useEffect, useRef, useState } from 'react';

// Motion policy (DESIGN.md): muted, playsinline, loop, visible pause control
// (WCAG 2.2.2), static poster under prefers-reduced-motion.
export default function VideoBlock({ src, poster, label, className = '' }) {
  const videoRef = useRef(null);
  // Autoplay can be blocked (low power mode, data saver); the play/pause
  // events on the element are the source of truth for the control's label.
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  };

  if (reduced) {
    return <img className={`video-block__media ${className}`} src={poster} alt={label} />;
  }

  return (
    <div className={`video-block ${className}`}>
      <video
        ref={videoRef}
        className="video-block__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className="video-block__pause" onClick={toggle}
        aria-label={playing ? 'Pause video' : 'Play video'}>
        {playing ? '❚❚' : '▶'}
      </button>
    </div>
  );
}
