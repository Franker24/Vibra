import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function AnimatedTitle({
  children,
  eyebrow,
  className = '',
  align = 'left',
  accent = 'from-cyan-300 via-white to-fuchsia-300',
}) {
  const wrapRef = useRef(null);
  const titleRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const root = wrapRef.current;
    const title = titleRef.current;
    const glow = glowRef.current;
    if (!root || !title) return;

    if (gsap) {
      gsap.fromTo(
        title,
        { opacity: 0, y: 28, rotateX: 18, filter: 'blur(10px)' },
        { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }
      );
    } else {
      title.animate(
        [
          { opacity: 0, transform: 'translateY(24px)', filter: 'blur(10px)' },
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
        ],
        { duration: 850, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      );
    }

    const handleMove = (event) => {
      const rect = root.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * -12;

      if (gsap) {
        gsap.to(title, { x, y, rotateX: y * 0.25, rotateY: x * 0.25, duration: 0.45, ease: 'power2.out' });
        if (glow) gsap.to(glow, { x: x * 2, y: y * 2, opacity: 0.9, duration: 0.5, ease: 'power2.out' });
      } else {
        title.style.transform = `translate(${x}px, ${y}px)`;
      }
    };

    const handleLeave = () => {
      if (gsap) {
        gsap.to(title, { x: 0, y: 0, rotateX: 0, rotateY: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
        if (glow) gsap.to(glow, { x: 0, y: 0, opacity: 0.45, duration: 0.6, ease: 'power2.out' });
      } else {
        title.style.transform = 'translate(0, 0)';
      }
    };

    root.addEventListener('mousemove', handleMove);
    root.addEventListener('mouseleave', handleLeave);

    return () => {
      root.removeEventListener('mousemove', handleMove);
      root.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative ${align === 'center' ? 'text-center' : ''} ${className}`}>
      <div
        ref={glowRef}
        className="pointer-events-none absolute -inset-x-4 -top-8 h-28 rounded-full bg-cyan-400/10 blur-3xl opacity-50"
      />
      {eyebrow && (
        <p className="relative z-10 mb-3 text-xs font-black uppercase tracking-[0.28em] text-cyan-300/80">
          {eyebrow}
        </p>
      )}
      <h1
        ref={titleRef}
        className={`relative z-10 text-4xl md:text-6xl font-black tracking-normal leading-[0.95] text-transparent bg-clip-text bg-gradient-to-r ${accent}`}
      >
        {children}
      </h1>
    </div>
  );
}
