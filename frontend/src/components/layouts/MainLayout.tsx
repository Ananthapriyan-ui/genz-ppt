import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Sparkles, Menu, X } from 'lucide-react';

const MainLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/30">
      {/* Navbar */}
      <nav className="border-b border-white/10 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center cursor-pointer">
              <Link to="/" className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                <span className="font-bold text-xl tracking-tight text-white">GenZ PPT</span>
              </Link>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:ml-6 md:flex md:items-center space-x-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-white transition-colors">Pricing</a>
              <div className="flex items-center space-x-4 ml-4">
                <Link to="/login" className="text-sm font-medium text-white hover:text-primary transition-colors">Log in</Link>
                <Link to="/register" className="text-sm font-medium bg-gradient-primary text-white px-4 py-2 rounded-full hover:shadow-[0_0_15px_rgba(124,58,237,0.5)] transition-all">Start for Free</Link>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-muted-foreground hover:text-white"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-card border-b border-white/10 px-4 pt-2 pb-4 space-y-1 shadow-2xl">
            <a href="#features" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-white">Features</a>
            <a href="#pricing" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-white">Pricing</a>
            <Link to="/login" className="block px-3 py-2 text-base font-medium text-white">Log in</Link>
            <Link to="/register" className="block px-3 py-2 text-base font-medium text-primary">Start for Free</Link>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col relative">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-card py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-bold text-lg text-white">GenZ PPT</span>
            </div>
            <p className="text-muted-foreground text-sm max-w-xs">
              Create. Design. Impress. The AI-powered presentation creator built for the next generation.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Templates</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/10 text-center text-xs text-muted-foreground/60 flex justify-between items-center flex-col sm:flex-row">
          <p>© 2026 GenZ PPT. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Made with ❤️ in Web Browser</p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
