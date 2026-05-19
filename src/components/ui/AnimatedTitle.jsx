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
  const glowRef = useRef(null);

  // Convert children to a stable string key to trigger animation on change
  const textString = typeof children === 'string'
    ? children
    : (Array.isArray(children) ? children.join('') : String(children || ''));

  const words = textString.split(' ');

  useEffect(() => {
    const root = wrapRef.current;
    const glow = glowRef.current;
    if (!root) return;

    const letters = root.querySelectorAll('.title-letter');
    if (letters.length === 0) return;

    // Reset styles to initial hidden state before animating (GSAP handles the initial hidden state instantly)
    gsap.set(letters, {
      y: '100%',
      opacity: 0,
      filter: 'blur(4px)',
    });

    if (glow) {
      gsap.set(glow, { scale: 0.8, opacity: 0 });
    }

    // Run entrance stagger animation immediately on mount or text update
    gsap.to(letters, {
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.8,
      stagger: 0.05,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    if (glow) {
      gsap.to(glow, {
        scale: 1.1,
        opacity: 0.6,
        duration: 1.2,
        ease: 'power2.out',
      });
    }

    // Mouse movement magnetic/parallax tracking reaction
    const handleMove = (event) => {
      const rect = root.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 20; // Magnetic push
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * -12;

      gsap.to(letters, {
        x: x * 0.45,
        y: y * 0.45,
        rotateX: y * 0.35,
        rotateY: x * 0.35,
        duration: 0.4,
        stagger: {
          each: 0.02,
          from: 'center'
        },
        ease: 'power2.out',
      });

      if (glow) {
        gsap.to(glow, {
          x: x * 2.0,
          y: y * 2.0,
          opacity: 0.9,
          scale: 1.2,
          duration: 0.5,
          ease: 'power2.out',
        });
      }
    };

    const handleLeave = () => {
      gsap.to(letters, {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.8,
        stagger: 0.01,
        ease: 'elastic.out(1, 0.5)',
      });

      if (glow) {
        gsap.to(glow, {
          x: 0,
          y: 0,
          opacity: 0.5,
          scale: 1.0,
          duration: 0.7,
          ease: 'power2.out',
        });
      }
    };

    root.addEventListener('mousemove', handleMove);
    root.addEventListener('mouseleave', handleLeave);

    return () => {
      root.removeEventListener('mousemove', handleMove);
      root.removeEventListener('mouseleave', handleLeave);
    };
  }, [textString]);

  return (
    <div ref={wrapRef} className={`relative select-none ${align === 'center' ? 'text-center' : ''} ${className}`}>
      <div
        ref={glowRef}
        className="pointer-events-none absolute -inset-x-4 -top-8 h-28 rounded-full bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 blur-3xl opacity-0"
      />
      {eyebrow && (
        <p className="relative z-10 mb-3 text-xs font-black uppercase tracking-[0.28em] text-cyan-300/80">
          {eyebrow}
        </p>
      )}
      <h1
        className="relative z-10 text-4xl md:text-6xl font-black tracking-normal leading-[0.95] text-white"
      >
        {words.map((word, wordIndex) => (
          <span
            key={`${word}-${wordIndex}`}
            className="inline-block whitespace-nowrap overflow-hidden py-1 mr-3 leading-none shrink-0"
          >
            <span className={`title-letter inline-block will-change-transform text-transparent bg-clip-text bg-gradient-to-r ${accent}`}>
              {word}
            </span>
          </span>
        ))}
      </h1>
    </div>
  );
}
