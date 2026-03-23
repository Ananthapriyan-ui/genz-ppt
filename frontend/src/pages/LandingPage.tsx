import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { features } from '../data/features';

const examplePrompts = [
  "Create a pitch deck for a food delivery startup...",
  "Make a 10-slide presentation on climate change...",
  "Build a college project on machine learning..."
];

const LandingPage = () => {
  const [promptIndex, setPromptIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Typing effect logic
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const currentPrompt = examplePrompts[promptIndex];

    if (!isDeleting && displayedText === currentPrompt) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayedText === '') {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setPromptIndex((prev) => (prev + 1) % examplePrompts.length);
      }, 0);
    } else {
      const nextText = isDeleting
        ? currentPrompt.substring(0, displayedText.length - 1)
        : currentPrompt.substring(0, displayedText.length + 1);

      timeout = setTimeout(() => setDisplayedText(nextText), isDeleting ? 30 : 60);
    }

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, promptIndex]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden flex flex-col items-center justify-center text-center">
        {/* Animated Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-[30rem] h-[30rem] bg-secondary/20 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[30rem] bg-accent/10 rounded-full blur-[150px] pointer-events-none"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-muted-foreground mb-8">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-ping"></span>
            GenZ PPT 2.0 is now live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-white leading-tight">
            Turn Your Ideas Into <br />
            <span className="text-gradient">Stunning Presentations</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Just type a prompt. GenZ PPT does the rest. The AI-powered presentation creator built for the next generation.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <a href="/register" className="bg-gradient-primary text-white font-semibold py-4 px-8 rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.4)] flex items-center gap-2">
              <Sparkles className="h-5 w-5" /> Start for Free
            </a>
            <button className="bg-transparent border border-white/20 text-white font-semibold py-4 px-8 rounded-full hover:bg-white/5 transition-colors">
              Watch Demo
            </button>
          </div>

          {/* Typing Prompt Container */}
          <div className="relative max-w-2xl mx-auto glass-panel rounded-2xl p-4 text-left border border-white/10 shadow-2xl">
            <div className="flex items-center gap-2 mb-3 px-2">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>
            <div className="bg-black/50 rounded-xl p-4 font-mono text-sm md:text-base text-gray-300 h-24 flex items-center">
              <span className="text-accent mr-2">➜</span>
              <span>{displayedText}</span>
              <span className="w-2 h-5 bg-primary ml-1 animate-pulse inline-block"></span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-24 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Everything you need to <span className="text-primary text-gradient">impress</span></h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">Stop wrestling with formatting. Let AI do the heavy lifting while you focus on the story.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
          {features.map((feature) => (
            <motion.div 
              key={feature.id}
              whileHover={{ y: -5 }} 
              className={`${feature.large ? 'md:col-span-2' : ''} bg-card rounded-3xl border ${feature.pro ? 'border-primary/30' : 'border-white/10'} p-8 glass-panel relative overflow-hidden group`}
            >
              <div className={`absolute top-0 right-0 w-64 h-64 bg-${feature.color}/20 rounded-full blur-[80px] group-hover:bg-${feature.color}/30 transition-colors`}></div>
              <feature.icon className={`h-10 w-10 text-${feature.color} mb-4 relative z-10`} />
              
              <div className="flex items-center gap-2 mb-2 relative z-10">
                <h3 className="text-2xl font-bold text-white">{feature.title}</h3>
                {feature.pro && (
                  <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded-md font-semibold border border-primary/30">PRO</span>
                )}
              </div>
              
              <p className="text-muted-foreground relative z-10">{feature.description}</p>
              
              {feature.visual === 'slides' && (
                <div className="mt-8 border border-white/10 rounded-xl bg-black/40 h-40 relative overflow-hidden">
                   <div className="absolute left-4 shadow-2xl top-1/2 -translate-y-1/2 w-32 h-24 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center transform -rotate-12 group-hover:-rotate-6 transition-transform">Slide 1</div>
                   <div className="absolute left-24 shadow-2xl top-1/2 -translate-y-1/2 w-32 h-24 bg-primary/20 rounded-lg border border-primary/30 flex items-center justify-center z-10 scale-110">Slide 2</div>
                   <div className="absolute left-48 shadow-2xl top-1/2 -translate-y-1/2 w-32 h-24 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center transform rotate-12 group-hover:rotate-6 transition-transform">Slide 3</div>
                </div>
              )}
              
              {feature.visual === 'colors' && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {['#7C3AED', '#EC4899', '#F97316', '#10B981', '#3B82F6', '#eab308'].map(color => (
                    <div key={color} className="w-8 h-8 rounded-full border-2 border-white/20" style={{ backgroundColor: color }}></div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground">Start for free, upgrade when you need superpowers.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="bg-card rounded-3xl border border-white/10 p-8 glass-panel flex flex-col">
              <h3 className="text-2xl font-semibold text-white mb-2">Free</h3>
              <p className="text-muted-foreground mb-6">Perfect for trying out GenZ PPT.</p>
              <div className="text-4xl font-bold text-white mb-8">₹0<span className="text-lg text-muted-foreground font-normal">/month</span></div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {['5 presentations/month', 'Up to 10 slides per deck', '8 basic themes', 'PDF Export only'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="h-5 w-5 text-white/50" /> {feature}
                  </li>
                ))}
              </ul>
              
              <a href="/register" className="w-full py-4 rounded-xl border border-white/20 text-white font-semibold hover:bg-white/5 transition-colors text-center">
                Get Started Free
              </a>
            </div>

            {/* Pro Plan */}
            <div className="bg-card rounded-3xl border border-primary p-8 glass-panel relative flex flex-col shadow-[0_0_30px_rgba(124,58,237,0.2)] transform md:-translate-y-4">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-primary"></div>
              <div className="absolute -top-4 right-8 bg-gradient-primary text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg">Most Popular</div>
              
              <h3 className="text-2xl font-semibold text-white mb-2 flex items-center gap-2">Pro <Sparkles className="h-5 w-5 text-yellow-400" /></h3>
              <p className="text-muted-foreground mb-6">For power users and professionals.</p>
              <div className="text-4xl font-bold text-white mb-8">₹100<span className="text-lg text-muted-foreground font-normal">/month</span></div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {['Unlimited presentations', 'Up to 50 slides per deck', '20+ premium stunning themes', 'Export PDF, PPTX, PNG, GIF', 'AI Image generation', 'No watermarks'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white">
                    <CheckCircle2 className="h-5 w-5 text-primary" /> {feature}
                  </li>
                ))}
              </ul>
              
              <a href="/register" className="w-full py-4 rounded-xl bg-gradient-primary text-white font-semibold hover:scale-105 transition-transform text-center shadow-[0_4px_14px_rgba(124,58,237,0.4)]">
                Upgrade to Pro
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
