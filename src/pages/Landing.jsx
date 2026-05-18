import DeezerTest from '../components/DeezerTest';

export default function Landing() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen pb-xl">
      <div className="absolute top-[10%] left-[20%] w-[40%] h-[40%] bg-primary-container/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[10%] right-[20%] w-[50%] h-[50%] bg-secondary-fixed-dim/10 blur-[150px] rounded-full"></div>
      
      <div className="relative z-10 text-center px-margin-mobile mt-32 mb-xl">
        <h1 className="font-display-lg text-[64px] md:text-[96px] tracking-tighter mb-md text-transparent bg-clip-text bg-gradient-to-r from-white via-primary to-secondary-fixed-dim">
          Feel The Energy Of Sound
        </h1>
        <p className="font-body-lg text-outline max-w-2xl mx-auto mb-xl">
          Dive into a limitless sonic nexus. High-fidelity audio, immersive visualizers, and a curated universe of elite artists await.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-md">
          <button className="px-xl py-md rounded-full bg-primary text-on-primary font-bold shadow-[0_0_30px_rgba(179,197,255,0.4)] hover:scale-105 active:scale-95 transition-all">
            Start Listening
          </button>
          <button className="px-xl py-md rounded-full border border-outline-variant hover:bg-white/5 transition-all">
            Explore Premium
          </button>
        </div>
      </div>

      {/* Componente de prueba de Deezer */}
      <DeezerTest />
    </div>
  );
}
