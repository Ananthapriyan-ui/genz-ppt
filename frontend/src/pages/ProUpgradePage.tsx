
import { Crown, CheckCircle2 } from 'lucide-react';

const ProUpgradePage = () => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
          <Crown className="h-8 w-8 text-yellow-400" /> Unlock Pro
        </h1>
        <p className="text-xl text-muted-foreground">Take your presentations to the next level.</p>
      </div>

      <div className="bg-card rounded-3xl border border-primary/30 p-8 shadow-[0_0_50px_rgba(124,58,237,0.15)] relative overflow-hidden glass-panel">
         <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/30 rounded-full blur-[80px]"></div>
         <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-secondary/30 rounded-full blur-[80px]"></div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="text-5xl font-bold text-white mb-2">₹100<span className="text-xl text-muted-foreground font-normal">/month</span></div>
          <p className="text-primary font-medium mb-8 bg-primary/10 px-4 py-1 rounded-full">Most Popular</p>

          <ul className="space-y-4 w-full max-w-sm mb-10">
            {[
              "Unlimited presentations",
              "Up to 50 slides per presentation",
              "20+ premium stunning themes",
              "Export as PDF, PPTX, PNG, GIF",
              "No GenZ PPT watermark",
              "AI Image Generation"
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-white">
                <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <button className="w-full max-w-sm bg-gradient-primary text-white font-bold py-4 rounded-xl text-lg hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.4)] relative group overflow-hidden">
             <div className="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
             Upgrade to Pro
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProUpgradePage;
