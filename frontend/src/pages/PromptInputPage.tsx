/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronDown, Check, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PromptInputPage = () => {
  const [prompt, setPrompt] = useState('');
  const [slideCount, setSlideCount] = useState<number>(10);
  const [tone, setTone] = useState<string>('Professional');
  const [language, setLanguage] = useState<string>('English');
  const [purpose, setPurpose] = useState<string>('Pitch Deck');
  const [theme, setTheme] = useState<string>('Auto (Contextual)');
  const navigate = useNavigate();

  const handleGenerate = () => {
    if (prompt.trim()) {
      navigate('/generating', { 
        state: { prompt, slideCount, tone, language, purpose, theme } 
      });
    }
  };

  const OptionPill = ({ label, value, options, onChange }: { label: string, value: any, options: any[], onChange: any }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <div className="relative">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm font-medium transition-colors text-white"
        >
          <span className="text-muted-foreground">{label}:</span> {value}
          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full left-0 mt-2 w-48 bg-card border border-white/10 rounded-xl shadow-2xl z-20 overflow-hidden glass-panel"
              >
                {options.map((opt: any) => (
                  <button
                    key={opt}
                    onClick={() => { onChange(opt); setIsOpen(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 flex items-center justify-between"
                  >
                    {opt}
                    {value === opt && <Check className="h-4 w-4 text-primary" />}
                  </button>
                ))}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col items-center justify-center p-6 text-center w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white tracking-tight flex items-center justify-center gap-3">
          What would you like to <span className="text-gradient">create?</span> <Wand2 className="h-8 w-8 text-primary animate-pulse" />
        </h1>
        <p className="text-muted-foreground mb-10 text-lg">Be as specific as you want. Our AI will handle the structure and design.</p>
        
        <div className="w-full relative group mb-8">
          <div className="absolute -inset-1 bg-gradient-primary rounded-3xl blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
          <div className="relative bg-card border border-white/10 rounded-2xl p-2 flex flex-col shadow-2xl overflow-hidden glass-panel">
            <textarea 
              className="w-full bg-transparent border-none text-white text-xl placeholder:text-muted-foreground/50 p-6 focus:outline-none focus:ring-0 resize-none h-40"
              placeholder="Describe your presentation... e.g. Create a pitch deck for a sustainable fashion brand targeting Gen Z. Focus on market gap, environmental impact, and revenue model."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              autoFocus
            />
            
            <div className="flex flex-wrap items-center gap-3 p-4 border-t border-white/5 bg-black/20">
               <OptionPill label="Slides" value={slideCount} options={[5, 8, 10, 15, 20]} onChange={setSlideCount} />
               <OptionPill label="Tone" value={tone} options={['Professional', 'Creative', 'Academic', 'Casual', 'Bold']} onChange={setTone} />
               <OptionPill label="Language" value={language} options={['English', 'Hindi', 'Spanish', 'French']} onChange={setLanguage} />
               <OptionPill label="Purpose" value={purpose} options={['Pitch Deck', 'Project', 'Report', 'Tutorial', 'Portfolio']} onChange={setPurpose} />
               <OptionPill label="Theme" value={theme} options={['Auto (Contextual)', 'Professional (Blue)', 'Creative (Pink/Purple)', 'Nature (Green)', 'Dark Mode', 'Vibrant', 'Minimalist']} onChange={setTheme} />
            </div>
          </div>
        </div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={!prompt.trim()}
          className="mx-auto flex items-center justify-center gap-2 bg-gradient-primary text-white font-bold py-4 px-12 rounded-full text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:shadow-[0_0_50px_rgba(124,58,237,0.6)] transition-all overflow-hidden relative group"
        >
          <div className="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
          <Sparkles className="h-6 w-6 relative z-10" />
          <span className="relative z-10">Generate with AI ✨</span>
        </motion.button>

        <div className="mt-12 flex flex-col items-center">
          <p className="text-sm text-muted-foreground mb-4">Or try an example prompt:</p>
          <div className="flex flex-wrap justify-center gap-3">
             {["🚀 Pitch deck for a new AI startup", "📚 History of Ancient Rome, 10 slides", "📊 Q3 Marketing Performance Review"].map((ex) => (
                <button 
                  key={ex}
                  onClick={() => setPrompt(ex)}
                  className="bg-white/5 border border-white/10 text-white text-sm px-4 py-2 rounded-xl hover:bg-white/10 hover:border-primary/50 transition-colors"
                >
                  {ex}
                </button>
             ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PromptInputPage;
