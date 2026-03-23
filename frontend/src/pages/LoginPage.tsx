import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Mail, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  
  const navigate = useNavigate();
  const { login, verifyOtp, isLoading, error, clearError } = useAuthStore();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      await login(email);
      setStep('otp');
    } catch {
      // Error is handled by store
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length !== 6) return;
    
    try {
      await verifyOtp(email, otpValue);
      navigate('/dashboard');
    } catch {
      // Error is handled by store
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="mb-8 text-center text-white">
          <Link to="/" className="inline-flex items-center gap-2 mb-6 group">
            <Sparkles className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
            <span className="font-bold text-3xl tracking-tight">GenZ PPT</span>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to continue creating magic.</p>
        </div>

        <div className="bg-card/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 glass-panel shadow-2xl relative overflow-hidden">
          {/* Decorative gradient line */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-primary"></div>

          <AnimatePresence mode="wait">
            {step === 'email' ? (
              <motion.form 
                key="email-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleEmailSubmit} 
                className="flex flex-col gap-6"
              >
                <div>
                  <label className="text-sm font-medium text-white mb-2 block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError(); }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-4 text-white placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/50 transition-all"
                      placeholder="hello@genzppt.com"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {error && <p className="text-destructive text-sm -mt-2">{error}</p>}

                <button 
                  type="submit" 
                  disabled={isLoading || !email}
                  className="w-full bg-gradient-primary text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(124,58,237,0.3)] relative group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                  {isLoading ? (
                     <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                  ) : (
                     <>Continue with Email <ArrowRight className="h-5 w-5" /></>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="otp-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleOtpSubmit} 
                className="flex flex-col gap-6 text-center"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-2">
                   <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Check your email</h3>
                  <p className="text-sm text-muted-foreground">We sent a 6-digit code to <br /><span className="text-white font-medium">{email}</span></p>
                  <p className="text-xs text-primary mt-2">Hint: Use 123456</p>
                </div>

                <div className="flex justify-between gap-2 mt-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-14 bg-black/40 border border-white/10 rounded-xl text-center text-xl font-bold text-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/50 transition-all font-mono"
                      autoFocus={index === 0}
                      disabled={isLoading}
                    />
                  ))}
                </div>

                {error && <p className="text-destructive text-sm mt-2">{error}</p>}

                <button 
                  type="submit" 
                  disabled={isLoading || otp.join('').length !== 6}
                  className="w-full bg-gradient-primary text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(124,58,237,0.3)] mt-4 relative group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                  {isLoading ? (
                     <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                  ) : (
                     'Verify & Sign In'
                  )}
                </button>
                
                <button 
                  type="button"
                  onClick={() => setStep('email')}
                  className="text-sm text-muted-foreground hover:text-white transition-colors disabled:opacity-50"
                  disabled={isLoading}
                >
                  &larr; Back to Email
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-muted-foreground mt-8 text-sm">
          Don't have an account? <Link to="/register" className="text-white hover:text-primary transition-colors font-medium">Create one</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
