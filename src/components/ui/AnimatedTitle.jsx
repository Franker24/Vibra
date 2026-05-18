import { useEffect, useRef, useState } from 'react';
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
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const root = wrapRef.current;
    const title = titleRef.current;
    const glow = glowRef.current;
    if (!root || !title) return;

    // Split text into words/letters for beautiful stagger effect
    const textContent = title.textContent || '';
    const words = textContent.split(' ');
    
    // We recreate the children as HTML spans for stagger
    title.innerHTML = words
      .map(
        (word) =>
          `<span class="inline-block whitespace-nowrap overflow-hidden py-2 mr-3 leading-none"><span class="title-letter inline-block translate-y-[120%] opacity-0 filter blur-[4px]">${word}</span></span>`
      )
      .join('');

    const letters = title.querySelectorAll('.title-letter');

    // Entrance animation trigger using IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            gsap.to(letters, {
              y: 0,
              opacity: 1,
              filter: 'blur(0px)',
              duration: 1.0,
              stagger: 0.08,
              ease: 'power4.out',
              overwrite: 'auto',
            });
            // Fade in and pulse the glow slightly
            if (glow) {
              gsap.fromTo(
                glow,
                { scale: 0.8, opacity: 0 },
                { scale: 1.1, opacity: 0.6, duration: 1.5, ease: 'power2.out' }
              );
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(root);

    // Mouse movement magnetic/parallax tracking reaction
    const handleMove = (event) => {
      const rect = root.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 24; // Magnetic push
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * -16;

      // Magnetic effect on individual words or entire title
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
          x: x * 2.5,
          y: y * 2.5,
          opacity: 0.9,
          scale: 1.25,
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
        duration: 0.85,
        stagger: 0.01,
        ease: 'elastic.out(1, 0.5)',
      });

      if (glow) {
        gsap.to(glow, {
          x: 0,
          y: 0,
          opacity: 0.5,
          scale: 1.0,
          duration: 0.8,
          ease: 'power2.out',
        });
      }
    };

    root.addEventListener('mousemove', handleMove);
    root.addEventListener('mouseleave', handleLeave);

    return () => {
      observer.disconnect();
      root.removeEventListener('mousemove', handleMove);
      root.removeEventListener('mouseleave', handleLeave);
    };
  }, [children, hasAnimated]);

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
        ref={titleRef}
        className={`relative z-10 text-4xl md:text-6xl font-black tracking-normal leading-[0.95] text-transparent bg-clip-text bg-gradient-to-r ${accent}`}
      >
        {children}
      </h1>
    </div>
  );
}
