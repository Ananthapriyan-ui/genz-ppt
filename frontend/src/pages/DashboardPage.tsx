
import { PlusCircle, FileText, Sparkles, Clock, MoreVertical, Layout, Edit, Share } from 'lucide-react';

const mockPresentations = [
  { id: 1, title: 'Q3 Marketing Strategy', slides: 12, lastEdited: '2 hours ago', color: '#7C3AED' },
  { id: 2, title: 'Startup Pitch Deck', slides: 8, lastEdited: 'Yesterday', color: '#EC4899' },
  { id: 3, title: 'AI Ethics Project', slides: 15, lastEdited: 'Oct 24, 2026', color: '#F97316' },
  { id: 4, title: 'Product Launch 2027', slides: 20, lastEdited: 'Oct 15, 2026', color: '#10B981' },
];

const promptSuggestions = [
  "Startup pitch deck",
  "College project on AI",
  "Marketing strategy 2025",
  "Resume presentation",
  "Product launch deck"
];

const DashboardPage = () => {
  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, Felix 👋</h1>
          <p className="text-muted-foreground">Ready to create something amazing today?</p>
        </div>
      </div>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Create New Block (large) */}
        <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary/20 via-card to-card p-[1px] rounded-3xl group cursor-pointer h-full">
          <div className="bg-card w-full h-full rounded-[23px] p-8 flex flex-col justify-between overflow-hidden relative glass-panel group-hover:bg-card/90 transition-colors">
            {/* Background animated blob */}
             <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px] group-hover:bg-primary/30 transition-colors group-hover:scale-110 duration-700"></div>
            
            <div className="mb-8 relative z-10">
              <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                <PlusCircle className="h-8 w-8" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2 group-hover:text-primary transition-colors">Create New Presentation</h2>
              <p className="text-muted-foreground text-lg">Start from scratch or use AI to generate slides instantly.</p>
            </div>

            <div className="bg-black/40 border border-white/10 rounded-xl p-2 flex items-center gap-2 relative z-10 focus-within:ring-1 focus-within:ring-primary/50 focus-within:border-primary/50 transition-all">
              <Sparkles className="h-5 w-5 text-primary ml-2" />
              <input 
                type="text" 
                placeholder="What do you want to present about?" 
                className="bg-transparent border-none text-white w-full p-2 focus:outline-none placeholder:text-muted-foreground/50"
              />
              <button className="bg-gradient-primary text-white px-4 py-2 rounded-lg font-medium shadow-md hover:scale-105 transition-transform">
                Generate
              </button>
            </div>
          </div>
        </div>

        {/* Stats Column */}
        <div className="flex flex-col gap-6">
          <div className="bg-card p-6 rounded-3xl border border-white/10 glass-panel flex items-center gap-4 group hover:border-white/20 transition-colors">
            <div className="h-12 w-12 rounded-full bg-blue-500/20 flex flex-shrink-0 items-center justify-center text-blue-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">12</p>
              <p className="text-sm text-muted-foreground">Total Presentations</p>
            </div>
          </div>

          <div className="bg-card p-6 rounded-3xl border border-white/10 glass-panel flex items-center gap-4 group hover:border-white/20 transition-colors">
            <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 text-green-400">
              <Layout className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">104</p>
              <p className="text-sm text-muted-foreground">Slides Created</p>
            </div>
          </div>

          <div className="bg-card p-6 rounded-3xl border border-white/10 glass-panel flex-1 flex flex-col justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2 relative z-10"><Sparkles className="h-4 w-4 text-secondary" /> Try these prompts</h3>
            <div className="flex flex-wrap gap-2 relative z-10">
              {promptSuggestions.map((prompt, i) => (
                <span key={i} className="text-xs bg-white/5 border border-white/10 text-muted-foreground px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white cursor-pointer transition-colors whitespace-nowrap">
                  {prompt}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Presentations */}
      <div>
        <div className="flex items-center justify-between mb-6 mt-4">
          <h2 className="text-xl font-bold text-white">Recent Presentations</h2>
          <button className="text-sm text-primary hover:text-primary-foreground transition-colors font-medium">View All &rarr;</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mockPresentations.map((pres) => (
            <div key={pres.id} className="group relative bg-card rounded-2xl border border-white/10 overflow-hidden glass-panel hover:border-white/20 transition-all hover:-translate-y-1 hover:shadow-2xl">
              {/* Thumbnail Area (perspective tilt on hover effect simulated) */}
              <div 
                className="aspect-video relative overflow-hidden bg-black/50 border-b border-white/10 p-4 transition-transform duration-500 group-hover:scale-105"
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 120%, ${pres.color}40, transparent 70%)`
                }}
              >
                <div className="absolute top-4 left-4 h-8 w-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: pres.color }}>
                   <span className="font-bold text-lg leading-none">{pres.title.charAt(0)}</span>
                </div>
                
                {/* Hover Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                   <button className="h-10 w-10 rounded-full bg-white/20 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors shadow-lg"><Edit className="h-5 w-5" /></button>
                   <button className="h-10 w-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors shadow-lg"><Share className="h-5 w-5" /></button>
                </div>
              </div>

              {/* Card info */}
              <div className="p-4 relative bg-card">
                <h3 className="font-semibold text-white mb-1 truncate pr-8">{pres.title}</h3>
                <div className="flex items-center gap-4 gap-y-2 flex-wrap text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Layout className="h-3 w-3" /> {pres.slides} slides</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {pres.lastEdited}</span>
                </div>
                
                <button className="absolute right-2 top-4 p-2 text-muted-foreground hover:text-white rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
