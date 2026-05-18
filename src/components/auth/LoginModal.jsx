import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useI18n } from '../../context/I18nContext';

export default function LoginModal({ isOpen, onClose, onLogin }) {
  const { t } = useI18n();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPassword('');
  }, [isOpen, mode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const isRegister = mode === 'register';

    if (!email || !password || (isRegister && !name.trim())) {
      setError(t('fillAllFields'));
      return;
    }

    if (password.length < 8) {
      setError(t('passwordTooShort'));
      return;
    }

    setLoading(true);
    setError('');

    setTimeout(() => {
      setLoading(false);
      onLogin({ email, name: isRegister ? name.trim() : undefined });
      onClose();
    }, 700);
  };

  const switchMode = () => {
    setMode((current) => (current === 'login' ? 'register' : 'login'));
  };

  const isRegister = mode === 'register';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl relative"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600/30 blur-[50px] rounded-full pointer-events-none"></div>
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-600/30 blur-[50px] rounded-full pointer-events-none"></div>

            <div className="p-8 relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-purple-500 text-3xl">graphic_eq</span>
                    <span className="text-2xl font-black tracking-normal text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">VIBRA</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">{isRegister ? t('createAccount') : t('signIn')}</h2>
                  <p className="text-gray-400 text-sm mt-1">{isRegister ? t('signUpSubtitle') : t('signInSubtitle')}</p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white/5 text-gray-400 flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-white/5 border border-white/10 mb-6">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`py-2 rounded-full text-sm font-black transition-all ${!isRegister ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                >
                  {t('signIn')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`py-2 rounded-full text-sm font-black transition-all ${isRegister ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                >
                  {t('signUp')}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-xl flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">error</span>
                    {error}
                  </div>
                )}

                {isRegister && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{t('name')}</label>
                    <div className="relative group">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors text-lg">person</span>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Audiophile Prime"
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{t('email')}</label>
                  <div className="relative group">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors text-lg">mail</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{t('password')}</label>
                  <div className="relative group">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors text-lg">lock</span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="********"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all"
                    />
                  </div>
                  <p className="text-xs text-gray-500 ml-1">{t('demoPasswordHint')}</p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(168,85,247,0.4)] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>{isRegister ? t('createAccount') : t('signIn')}</span>
                      <span className="material-symbols-outlined text-lg">arrow_forward</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-gray-500 text-xs mb-2">{t('demoOnly')}</p>
                <button onClick={switchMode} className="text-purple-400 text-sm font-bold hover:text-purple-300 transition-colors">
                  {isRegister ? `${t('hasAccount')} ${t('backToSignIn')}` : `${t('noAccount')} ${t('signUpFree')}`}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
