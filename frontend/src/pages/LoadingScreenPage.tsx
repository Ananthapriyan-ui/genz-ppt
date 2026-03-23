import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, CircleDashed } from 'lucide-react';

const steps = [
  "Understanding your topic...",
  "Researching key concepts...",
  "Structuring your slides...",
  "Applying design theme...",
  "Adding AI suggestions..."
];

const funMessages = [
  "Making it look amazing 🎨",
  "Sprinkling some AI magic ✨",
  "Your slides are taking shape 🚀",
  "Adding that GenZ flavor 💅",
  "Aligning all the pixels 📐"
];

const LoadingScreenPage = () => {
  const [progress, setProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const generationData = location.state || {}; // { prompt, slideCount, tone, language, purpose }

  // Progress logic
  useEffect(() => {
    // Artificial progress ring just for visual feedback
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 90 ? 90 : prev + 2));
    }, 100);

    const fetchOutline = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/generate/outline', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(generationData)
            });
            const data = await res.json();
            
            if (res.ok && data.outline) {
                setProgress(100);
                clearInterval(interval);
                setTimeout(() => navigate('/review', { state: { ...generationData, generatedOutline: data.outline } }), 600);
            } else {
                 console.error("AI Generation Error:", data);
                 // Fallback on error
                 clearInterval(interval);
                 navigate(-1);
            }
        } catch (err) {
            console.error("Failed to reach backend", err);
            clearInterval(interval);
            navigate(-1);
        }
    };

    // Execute once
    if (generationData?.prompt) {
        fetchOutline();
    } else {
        clearInterval(interval);
        navigate(-1);
    }

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]); // Intentionally leaving generationData out of deps to run only once on mount

  // Step progression logic based on percentage
  useEffect(() => {
    const stepThreshold = 100 / steps.length;
    const newStepIndex = Math.min(
      Math.floor(progress / stepThreshold),
      steps.length - 1
    );
    if (newStepIndex !== currentStepIndex) {
      setTimeout(() => setCurrentStepIndex(newStepIndex), 0);
    }
  }, [progress, currentStepIndex]);

  // Cycle fun messages
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % funMessages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full text-white pb-20 px-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-primary/10 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-lg flex flex-col items-center"
      >
        {/* Progress Circle */}
        <div className="relative w-48 h-48 flex items-center justify-center mb-12">
          {/* Static background circle */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle 
              cx="96" cy="96" r="88" 
              className="stroke-white/10 fill-none stroke-[8px]" 
            />
            {/* Animated progress circle */}
            <circle 
              cx="96" cy="96" r="88" 
              className="stroke-primary fill-none stroke-[8px] transition-all duration-300 ease-out" 
              strokeDasharray={2 * Math.PI * 88}
              strokeDashoffset={2 * Math.PI * 88 * (1 - progress / 100)}
              strokeLinecap="round"
            />
          </svg>
          
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 rounded-full blur-xl animate-pulse -z-10"></div>
          
          <div className="text-5xl font-bold font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
            {Math.round(progress)}<span className="text-2xl">%</span>
          </div>
        </div>

        {/* Fun cycling message */}
        <motion.h2 
          key={messageIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-2xl font-semibold mb-10 h-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent"
        >
          {funMessages[messageIndex]}
        </motion.h2>

        {/* Steps List */}
        <div className="w-full bg-card/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl">
          <div className="space-y-4">
            {steps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div 
                  key={index} 
                  className={`flex items-center gap-3 transition-opacity duration-300 ${
                    isCompleted ? 'opacity-100' : isCurrent ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0" />
                  ) : isCurrent ? (
                    <CircleDashed className="h-6 w-6 text-primary animate-spin flex-shrink-0" />
                  ) : (
                    <div className="h-6 w-6 rounded-full border-2 border-white/20 flex-shrink-0"></div>
                  )}
                  <span className={`text-lg font-medium ${isCompleted ? 'text-white' : isCurrent ? 'text-white' : 'text-muted-foreground'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </motion.div>
    </div>
  );
};

export default LoadingScreenPage;
