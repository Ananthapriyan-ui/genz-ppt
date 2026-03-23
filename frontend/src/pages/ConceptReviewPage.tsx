import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Sparkles, GripVertical, Check, X } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface OutlineItem {
  id: string;
  title: string;
  description: string;
}

const SortableItem = ({ item, index }: { item: OutlineItem, index: number }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-4 group">
       <button {...listeners} className="cursor-grab active:cursor-grabbing p-2 text-muted-foreground hover:text-white transition-colors">
          <GripVertical className="h-5 w-5" />
       </button>
       <div className="h-8 w-8 rounded-full bg-black/40 flex items-center justify-center font-bold text-muted-foreground shrink-0">{index + 1}</div>
       <div className="flex-1">
          <input 
             type="text" 
             defaultValue={item.title} 
             className="font-semibold text-lg text-white bg-transparent border-none p-0 focus:ring-0 w-full mb-1 focus:outline-none focus:border-b focus:border-primary/50"
          />
          <input 
             type="text" 
             defaultValue={item.description} 
             className="text-sm text-muted-foreground bg-transparent border-none p-0 focus:ring-0 w-full focus:outline-none"
          />
       </div>
    </div>
  );
};

const defaultOutline = [
  { id: '1', title: 'Introduction to GenZ Fashion', description: 'Briefly explain the current state of sustainable fashion among youth.' },
  { id: '2', title: 'The Problem Matrix', description: 'Why fast fashion is destroying the planet.' },
  { id: '3', title: 'Market Opportunity', description: 'Analyzing the purchasing power and values of Gen Z consumers.' },
  { id: '4', title: 'Our Solution', description: 'Upcycled, trendy clothing that doesn\'t break the bank.' },
  { id: '5', title: 'Revenue Model', description: 'Subscription boxes and direct-to-consumer sales.' },
  { id: '6', title: 'Team & Vision', description: 'Who we are and where we are going.' },
];

const ConceptReviewPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const generationData = location.state as { 
      prompt: string, 
      slideCount: number, 
      tone: string, 
      language: string, 
      purpose: string,
      generatedOutline?: OutlineItem[] 
  } | null;

  const [outline, setOutline] = useState<OutlineItem[]>(defaultOutline);

  useEffect(() => {
    // Generate some dynamic mock titles if a prompt was provided
    if (generationData?.generatedOutline && generationData.generatedOutline.length > 0) {
      setTimeout(() => setOutline(generationData.generatedOutline as OutlineItem[]), 0);
    }
  }, [generationData]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setOutline((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const [suggestions, setSuggestions] = useState([
    { id: 's1', type: 'add', text: 'Add a competitor analysis slide after Market Opportunity?', color: 'border-l-secondary' },
    { id: 's2', type: 'add', text: 'Include market size data (TAM/SAM/SOM)?', color: 'border-l-accent' },
    { id: 's3', type: 'modify', text: 'Change tone of the Revenue Model slide to be more data-driven.', color: 'border-l-primary' },
  ]);

  const handleSuggestionAction = (id: string) => {
    setSuggestions(suggestions.filter(s => s.id !== id));
    // In a real app, 'apply' would modify the outline state
  };

  const handleGenerateClick = () => {
    navigate('/editor/mock-id', { state: { outline, generationData } });
  }

  return (
    <div className="p-8 h-full flex flex-col text-white max-w-7xl mx-auto overflow-hidden">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-6 border-b border-white/10 shrink-0">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 mb-2">
            AI Concept Review <Sparkles className="h-6 w-6 text-primary animate-pulse" />
          </h1>
          <p className="text-muted-foreground">Review, reorder, and refine the generated outline before rendering the final slides.</p>
        </div>
        <button 
          onClick={handleGenerateClick}
          className="mt-4 md:mt-0 bg-gradient-primary shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:scale-105 text-white font-bold py-3 px-8 rounded-full flex items-center gap-2 transition-transform"
        >
          Looks Good, Generate Slides <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0 pb-4">
        {/* Outline Column */}
        <div className="lg:col-span-2 bg-card rounded-3xl border border-white/10 p-6 overflow-y-auto hidden-scrollbar relative glass-panel flex flex-col">
          <div className="flex justify-between items-center mb-6 shrink-0">
             <h2 className="text-xl font-semibold">Generated Outline <span className="text-muted-foreground text-sm font-normal">({outline.length} Slides)</span></h2>
             <button className="text-sm text-primary hover:text-primary-foreground font-medium flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-lg transition-colors">
                + Add Custom Slide
             </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2">
             <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
               <SortableContext items={outline} strategy={verticalListSortingStrategy}>
                 <div className="space-y-4">
                   {outline.map((item, index) => (
                     <SortableItem key={item.id} item={item} index={index} />
                   ))}
                 </div>
               </SortableContext>
             </DndContext>
          </div>
        </div>
        
        {/* AI Suggestions Column */}
        <div className="bg-card rounded-3xl border border-primary/30 p-6 overflow-y-auto hidden-scrollbar glass-panel relative shadow-[0_0_30px_rgba(124,58,237,0.15)] flex flex-col">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[50px] pointer-events-none"></div>
          
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white shrink-0 relative z-10">
            <Sparkles className="h-5 w-5 text-secondary" /> AI Suggestions
          </h2>
          
          <div className="space-y-4 relative z-10 flex-1 overflow-y-auto pr-2">
            {suggestions.length === 0 ? (
               <div className="text-center text-muted-foreground mt-10">No more suggestions! You're good to go.</div>
            ) : (
               suggestions.map((suggestion) => (
                 <div key={suggestion.id} className={`p-4 bg-white/5 border border-white/10 rounded-xl border-l-4 ${suggestion.color} hover:bg-white/10 transition-colors`}>
                   <p className="text-sm mb-4 leading-relaxed font-medium">💡 {suggestion.text}</p>
                   <div className="flex gap-2">
                     <button 
                       onClick={() => handleSuggestionAction(suggestion.id)}
                       className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                     >
                       <Check className="h-4 w-4" /> Apply
                     </button>
                     <button 
                       onClick={() => handleSuggestionAction(suggestion.id)}
                       className="flex-1 border border-white/10 hover:bg-white/10 text-muted-foreground hover:text-white text-xs py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                     >
                       <X className="h-4 w-4" /> Skip
                     </button>
                   </div>
                 </div>
               ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConceptReviewPage;
