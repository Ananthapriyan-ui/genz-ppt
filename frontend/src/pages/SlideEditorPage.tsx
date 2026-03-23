import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { GripVertical, Plus, Image as ImageIcon, Type, Sparkles, Copy, Trash2, LayoutTemplate, MonitorPlay, Download, Share2, Undo2, Redo2 } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SlideData {
  id: string;
  title: string;
  content: string;
  color: string;
}

// -------------------------------------------------------------
// Sortable Thumbnail Component
// -------------------------------------------------------------
const SortableThumbnail = ({ slide, index, isActive, onSelect }: { slide: SlideData, index: number, isActive: boolean, onSelect: (id: string) => void }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: slide.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group mb-4">
      <div className="absolute -left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 items-center z-20">
        <button {...listeners} {...attributes} className="p-1 hover:bg-white/10 rounded cursor-grab active:cursor-grabbing text-muted-foreground hover:text-white">
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div 
        onClick={() => onSelect(slide.id)}
        className={`ml-6 mr-4 aspect-[16/9] rounded-lg border-2 flex flex-col p-2 cursor-pointer transition-all overflow-hidden relative shadow-md group-hover:shadow-xl ${
          isActive ? 'border-primary ring-2 ring-primary/30 z-10 scale-105' : 'border-white/10 hover:border-white/30 hover:scale-[1.02]'
        }`}
        style={{
           backgroundImage: `linear-gradient(135deg, ${slide.color}20 0%, transparent 100%)`
        }}
      >
         <span className="absolute top-1 left-2 text-xs font-bold text-muted-foreground group-hover:text-white transition-colors">{index + 1}</span>
         <div className="mt-4 text-xs font-semibold text-white px-2 truncate">{slide.title}</div>
         <div className="mt-1 text-[8px] text-muted-foreground px-2 line-clamp-2" dangerouslySetInnerHTML={{ __html: slide.content }}></div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Main Editor Component
// -------------------------------------------------------------
const SlideEditorPage = () => {
  const location = useLocation();
  const state = location.state as { 
    outline?: { id: string, title: string, description: string }[], 
    generationData?: { tone?: string; language?: string; theme?: string }
  } | null;

  const [slides, setSlides] = useState<SlideData[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [activeSlideId, setActiveSlideId] = useState<string>('');

  React.useEffect(() => {
    const generateSlides = async () => {
      if (state?.outline && state.outline.length > 0) {
        try {
          const res = await fetch('http://localhost:5000/api/generate/slides', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               outline: state.outline,
               tone: state.generationData?.tone || 'Professional',
               language: state.generationData?.language || 'English',
               theme: state.generationData?.theme || 'Auto (Contextual)'
            })
          });
          const data = await res.json();
          if (res.ok && data.slides) {
             // Use the most common color or first slide's color as the base deck theme
             const defaultColor = data.slides[0]?.color || '#7C3AED';
             
             const coloredSlides = data.slides.map((s: { id: string; title: string; content: string; color?: string }) => ({
                 ...s,
                 color: s.color || defaultColor
             }));
             setSlides(coloredSlides);
             setActiveSlideId(coloredSlides[0].id);
          }
        } catch (err) {
          console.error("Failed to generate slides", err);
        } finally {
          setIsGenerating(false);
        }
      } else {
        // Fallback default slides
        const defaultSlides = [
          { id: '1', title: 'GenZ Fashion', content: '<ul><li>Current market trends</li><li>Sustainability gap</li></ul>', color: '#7C3AED' },
          { id: '2', title: 'The Problem', content: '<p>Fast fashion generates 92M tons of waste.</p>', color: '#EC4899' },
          { id: '3', title: 'Our Solution', content: '<p>Upcycled streetwear.</p>', color: '#F97316' },
        ];
        setSlides(defaultSlides);
        setActiveSlideId('1');
        setIsGenerating(false);
      }
    };

    generateSlides();
  }, [state?.outline, state?.generationData]); // Run on mount or state change

  const activeSlideIndex = slides.findIndex(s => s.id === activeSlideId);
  const activeSlide = slides[activeSlideIndex] || null;

  // TipTap Editor Setup
  const editor = useEditor({
    extensions: [StarterKit],
    content: activeSlide?.content || '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-lg max-w-none focus:outline-none min-h-[300px]',
      },
    },
    onUpdate: ({ editor }) => {
      setSlides(current => current.map(s => s.id === activeSlideId ? { ...s, content: editor.getHTML() } : s));
    }
  });

  // Update editor content when active slide changes
  React.useEffect(() => {
    if (editor && activeSlide) {
      if (editor.getHTML() !== activeSlide.content) {
        editor.commands.setContent(activeSlide.content);
      }
    }
  }, [activeSlideId, editor, activeSlide]);

  // Handle slide title update
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlides(current => current.map(s => s.id === activeSlideId ? { ...s, title: e.target.value } : s));
  };


  // Drag and Drop Logic
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSlides((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addSlide = () => {
    const newSlideId = Math.random().toString(36).substr(2, 9);
    const newSlide = { id: newSlideId, title: 'New Slide', content: '<p>Add content here...</p>', color: '#3B82F6' };
    const newSlides = [...slides];
    newSlides.splice(activeSlideIndex + 1, 0, newSlide);
    setSlides(newSlides);
    setActiveSlideId(newSlideId);
  };

  const handleExport = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/export/pptx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides })
      });
      if (!res.ok) throw new Error("Export failed");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GenZ_Presentation.pptx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch(err) {
      console.error(err);
      alert("Failed to export PPTX");
    }
  };

  if (isGenerating) {
     return (
        <div className="flex flex-col items-center justify-center h-full w-full text-white bg-background">
           <Sparkles className="h-10 w-10 text-primary animate-pulse mb-4" />
           <h2 className="text-2xl font-bold">Generating your final slides...</h2>
           <p className="text-muted-foreground mt-2">Writing high-converting copy using AI.</p>
        </div>
     );
  }

  return (
    <div className="flex flex-col h-full w-full text-white bg-background overflow-hidden relative">
      {/* Top Toolbar */}
      <header className="h-14 border-b border-white/10 bg-card/80 backdrop-blur-md flex items-center justify-between px-4 z-40 shrink-0">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 hover:bg-white/5 p-2 rounded-lg transition-colors group">
             <span className="font-semibold text-sm">Sustainable Fashion Deck</span>
             <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-muted-foreground group-hover:text-white">v1</span>
          </button>
          <div className="h-4 w-px bg-white/20"></div>
          <span className="text-xs font-medium text-emerald-400 flex items-center gap-1 bg-emerald-400/10 px-2 py-1 rounded-full border border-emerald-400/20 shadow-[0_0_10px_rgba(52,211,153,0.1)]">
             <CloudIcon /> Saved
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Editor Controls */}
          <div className="flex items-center bg-black/40 border border-white/10 rounded-lg p-1 mr-2">
             <button onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()} className="p-1.5 rounded hover:bg-white/10 text-muted-foreground hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors">
               <Undo2 className="h-4 w-4" />
             </button>
             <button onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()} className="p-1.5 rounded hover:bg-white/10 text-muted-foreground hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors">
               <Redo2 className="h-4 w-4" />
             </button>
          </div>

          <button className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-colors font-medium">
             <MonitorPlay className="h-4 w-4 text-green-400" /> Present 
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 text-sm bg-white text-black hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors font-semibold">
             <Download className="h-4 w-4" /> Export
          </button>
          <button className="flex items-center gap-2 text-sm bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 px-3 py-1.5 rounded-lg transition-colors font-semibold">
             <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Thumbnail Strip */}
        <aside className="w-48 border-r border-white/10 bg-card/60 flex flex-col relative z-30 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
          <div className="p-3 border-b border-white/10 flex justify-between items-center bg-black/20">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Slides ({slides.length})</span>
            <button onClick={addSlide} className="h-6 w-6 rounded flex items-center justify-center bg-primary text-white hover:bg-primary/80 transition-colors shadow-lg">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto hidden-scrollbar py-4 pt-6">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
               <SortableContext items={slides} strategy={verticalListSortingStrategy}>
                 {slides.map((slide, index) => (
                   <SortableThumbnail 
                     key={slide.id} 
                     slide={slide} 
                     index={index} 
                     isActive={slide.id === activeSlideId} 
                     onSelect={setActiveSlideId} 
                   />
                 ))}
               </SortableContext>
            </DndContext>
          </div>
        </aside>

        {/* Center Canvas Area */}
        <main className="flex-1 flex flex-col relative bg-[#0a0a0f]">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:40px_40px] pointer-events-none"></div>
          
          {/* Toolbar for canvas elements */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-card border border-white/10 rounded-full px-4 py-2 flex items-center gap-4 shadow-2xl z-20 glass-panel">
            <button className="p-2 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors group relative">
               <Type className="h-5 w-5" />
               <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Text Box</span>
            </button>
            <button className="p-2 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors group relative">
               <ImageIcon className="h-5 w-5" />
               <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Image</span>
            </button>
            <div className="h-6 w-px bg-white/20"></div>
            <button className="p-2 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors group relative">
               <LayoutTemplate className="h-5 w-5" />
               <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Layouts</span>
            </button>
            <button className="p-2 hover:bg-primary/20 text-primary rounded-full transition-colors group relative border border-primary/30 shadow-[0_0_10px_rgba(124,58,237,0.3)] bg-primary/10">
               <Sparkles className="h-5 w-5" />
               <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">AI Redesign</span>
            </button>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center p-12">
            {/* The Actual Slide */}
            {activeSlide && (
              <div 
                className="w-full max-w-5xl aspect-[16/9] bg-card border border-white/20 shadow-2xl rounded-xl relative overflow-hidden group transition-all duration-300"
                style={{
                  backgroundImage: `radial-gradient(circle at 100% 0%, ${activeSlide.color}30 0%, transparent 60%)`
                }}
              >
                {/* Slide Decorative Top Border */}
                <div className="absolute top-0 left-0 w-full h-2" style={{ backgroundColor: activeSlide.color }}></div>
                
                <div className="p-12 h-full flex flex-col">
                  {/* Editable Title */}
                  <input 
                    type="text"
                    value={activeSlide.title}
                    onChange={handleTitleChange}
                    className="text-5xl font-bold mb-8 bg-transparent border-none focus:outline-none focus:ring-0 text-white w-full placeholder:text-white/20 z-10 relative"
                    placeholder="Enter slide title..."
                  />

                  {/* Rich Text Editor for Body */}
                  <div className="flex-1 relative z-10 w-full hover:bg-white/[0.02] rounded-xl transition-colors p-4 -ml-4 border border-transparent hover:border-white/10 cursor-text">
                    <EditorContent editor={editor} className="h-full" />
                  </div>
                </div>

                {/* Slide Number */}
                <div className="absolute bottom-6 right-6 text-sm font-bold text-muted-foreground">{activeSlideIndex + 1}</div>
              </div>
            )}
          </div>
        </main>

        {/* Right AI & Properties Panel */}
        <aside className="w-80 border-l border-white/10 bg-card/60 flex flex-col relative z-30 shrink-0">
          <div className="p-4 border-b border-white/10 bg-black/20 flex gap-4">
             <button className="text-sm font-semibold text-white border-b-2 border-primary pb-2 flex-1 text-center">Design ✨</button>
             <button className="text-sm font-medium text-muted-foreground hover:text-white pb-2 flex-1 text-center transition-colors">Notes</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6 hidden-scrollbar">
             {/* AI Suggestions Block */}
             <div>
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Sparkles className="h-3 w-3 text-secondary animate-pulse" /> 
                  AI Assistant
                </h3>
                <div className="space-y-3">
                   <div className="p-3 bg-secondary/10 border border-secondary/20 rounded-xl relative overflow-hidden group border-l-2 border-l-secondary">
                     <p className="text-sm text-white mb-3">This slide has very little text. Want me to format it as a large quote block?</p>
                     <div className="flex gap-2 relative z-10">
                       <button className="flex-1 bg-secondary hover:bg-pink-500 text-white text-xs py-1.5 rounded font-semibold transition-colors shadow-lg">Apply Style</button>
                       <button className="px-3 bg-white/10 hover:bg-white/20 text-white text-xs py-1.5 rounded transition-colors">Ignore</button>
                     </div>
                   </div>
                   
                   <button className="w-full p-3 border border-dashed border-white/20 rounded-xl hover:bg-white/5 hover:border-primary/50 text-sm text-muted-foreground flex items-center justify-center gap-2 transition-all group">
                     <ImageIcon className="h-4 w-4 group-hover:text-primary transition-colors" /> Generate Image for this slide
                   </button>
                </div>
             </div>

             {/* Slide Properties */}
             <div>
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Slide Theme</h3>
                <div className="grid grid-cols-5 gap-2">
                   {['#7C3AED', '#EC4899', '#F97316', '#10B981', '#3B82F6', '#eab308', '#ef4444', '#8b5cf6', '#14b8a6', '#f43f5e'].map(c => (
                     <button 
                       key={c}
                       onClick={() => setSlides(current => current.map(s => s.id === activeSlideId ? { ...s, color: c } : s))}
                       className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${activeSlide?.color === c ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'border-transparent'}`}
                       style={{ backgroundColor: c }}
                     />
                   ))}
                </div>
             </div>

             {/* Slide Actions */}
             <div>
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Slide Actions</h3>
                <div className="space-y-2">
                   <button className="w-full p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-sm text-white flex items-center gap-3 transition-colors">
                     <Copy className="h-4 w-4 text-muted-foreground" /> Duplicate Slide
                   </button>
                   <button className="w-full p-3 bg-destructive/10 border border-destructive/20 rounded-xl hover:bg-destructive/20 text-sm text-destructive flex items-center gap-3 transition-colors">
                     <Trash2 className="h-4 w-4" /> Delete Slide
                   </button>
                </div>
             </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

// Simple cloud icon component embedded
const CloudIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.138 20.1983 10.2017 17.887 10.0192C17.4815 6.09633 14.1594 3 10 3C5.58172 3 2 6.58172 2 11C2 11.2385 2.01053 11.4745 2.03088 11.707C1.55836 12.0109 1.25 12.5457 1.25 13.125C1.25 14.0225 1.97754 14.75 2.875 14.75H4M17.5 19H12M17.5 19H9.5C7.567 19 6 17.433 6 15.5C6 14.0754 6.85243 12.8505 8.11893 12.3082"/></svg>
);

export default SlideEditorPage;
