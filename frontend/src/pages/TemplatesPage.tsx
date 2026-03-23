import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Sparkles, 
  Layout, 
  Layers, 
  Briefcase, 
  Lightbulb, 
  Zap,
  Star
} from 'lucide-react';

const categories = [
  { id: 'all', name: 'All Templates', icon: Layout },
  { id: 'trending', name: 'Trending', icon: Sparkles },
  { id: 'professional', name: 'Professional', icon: Briefcase },
  { id: 'creative', name: 'Creative', icon: Lightbulb },
  { id: 'education', name: 'Education', icon: Layers },
];

const templates = [
  {
    id: 1,
    title: 'Startup Pitch Deck',
    category: 'professional',
    slides: 12,
    rating: 4.8,
    color: '#7C3AED',
    trending: true,
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 2,
    title: 'Minimalist Portfolio',
    category: 'creative',
    slides: 8,
    rating: 4.9,
    color: '#EC4899',
    trending: true,
    image: 'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 3,
    title: 'Marketing Strategy 2026',
    category: 'trending',
    slides: 15,
    rating: 4.7,
    color: '#F97316',
    trending: true,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 4,
    title: 'AI Ethics Presentation',
    category: 'education',
    slides: 10,
    rating: 4.6,
    color: '#10B981',
    trending: false,
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 5,
    title: 'GenZ Style Guide',
    category: 'creative',
    slides: 20,
    rating: 5.0,
    color: '#3B82F6',
    trending: true,
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 6,
    title: 'Sustainable Future Deck',
    category: 'education',
    slides: 14,
    rating: 4.5,
    color: '#eab308',
    trending: false,
    image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 7,
    title: 'Advanced Physics Course',
    category: 'education',
    slides: 25,
    rating: 4.9,
    color: '#6366f1',
    trending: true,
    image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 8,
    title: 'B2B Sales Masterclass',
    category: 'professional',
    slides: 18,
    rating: 4.7,
    color: '#0f172a',
    trending: false,
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 9,
    title: 'UI/UX Case Study',
    category: 'creative',
    slides: 10,
    rating: 4.8,
    color: '#8b5cf6',
    trending: true,
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 10,
    title: 'Quarterly Growth Review',
    category: 'professional',
    slides: 12,
    rating: 4.6,
    color: '#10b981',
    trending: true,
    image: 'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 11,
    title: 'Modern Art History',
    category: 'education',
    slides: 30,
    rating: 5.0,
    color: '#f43f5e',
    trending: false,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&auto=format&fit=crop&q=60'
  },
  {
    id: 12,
    title: 'Crypto Market Analysis',
    category: 'trending',
    slides: 14,
    rating: 4.4,
    color: '#f59e0b',
    trending: true,
    image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=800&auto=format&fit=crop&q=60'
  },
];

const TemplatesPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = activeCategory === 'all' || 
                           template.category === activeCategory || 
                           (activeCategory === 'trending' && template.trending);
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Templates Library</h1>
          <p className="text-muted-foreground">Choose a starting point or let AI create from a prompt.</p>
        </div>
        
        <div className="relative group min-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search templates..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all border ${
              activeCategory === cat.id 
                ? 'bg-primary border-primary text-white shadow-[0_0_15px_rgba(124,58,237,0.4)]' 
                : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:border-white/20'
            }`}
          >
            <cat.icon className="h-4 w-4" />
            <span className="text-sm font-medium">{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="group bg-card rounded-[2rem] border border-white/10 overflow-hidden glass-panel hover:border-primary/50 transition-all duration-300 shadow-xl"
            >
              <div className="aspect-[4/3] relative overflow-hidden bg-black/40">
                <img 
                  src={template.image} 
                  alt={template.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-90"
                />
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button className="bg-primary text-white px-6 py-2.5 rounded-full font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg">
                    <Zap className="h-4 w-4" /> Use Template
                  </button>
                </div>

                {/* Badge */}
                {template.trending && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-primary to-secondary text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                    <Sparkles className="h-3 w-3" /> TRENDING
                  </div>
                )}
                
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/10">
                  {template.slides} SLIDES
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-primary tracking-widest uppercase">
                    {template.category}
                  </span>
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="h-3 w-3 fill-current" />
                    <span className="text-xs font-bold text-white">{template.rating}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-primary transition-colors">{template.title}</h3>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-primary to-secondary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(template.rating / 5) * 100}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  ></motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
            <Search className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No templates found</h3>
          <p className="text-muted-foreground max-w-xs mx-auto">Try adjusting your search or category filters to find what you're looking for.</p>
          <button 
            onClick={() => {setActiveCategory('all'); setSearchQuery('');}}
            className="text-primary font-semibold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
};

export default TemplatesPage;
