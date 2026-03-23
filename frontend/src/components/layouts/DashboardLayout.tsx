
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Settings, User as UserIcon, Bell, Search, Sparkles, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const isPro = user?.isPro || false;
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Templates', icon: Sparkles, path: '/templates' },
    { name: 'Profile', icon: UserIcon, path: '/profile' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-white/10 flex flex-col justify-between flex-shrink-0 animate-in slide-in-from-left duration-300">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-white/10">
            <Link to="/" className="flex items-center gap-2 group">
              <Sparkles className="h-6 w-6 text-primary group-hover:animate-pulse" />
              <span className="font-bold text-xl tracking-tight text-white">GenZ PPT</span>
            </Link>
          </div>
          
          <div className="p-4">
            <Link to="/create" className="w-full flex items-center justify-center gap-2 bg-gradient-primary text-white py-3 px-4 rounded-xl font-medium hover:shadow-[0_0_15px_rgba(124,58,237,0.5)] transition-all mb-6">
              <PlusCircle className="h-5 w-5" />
              Create New
            </Link>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-white/10 text-white font-medium' : 'text-muted-foreground hover:bg-white/5 hover:text-white'}`}
                  >
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Pro Banner / User Profile in Sidebar */}
        <div className="p-4 mt-auto space-y-4">
          {!isPro && (
            <div className="bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 rounded-xl p-4 relative overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate('/pro')}>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">👑</span>
                <span className="font-bold text-white">Unlock Pro</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">Get unlimited slides & premium themes for ₹100/mo.</p>
              <Link to="/pro" className="text-xs font-semibold text-primary group-hover:text-primary-foreground transition-colors flex items-center gap-1">
                Upgrade Now &rarr;
              </Link>
            </div>
          )}
          
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 border border-white/10">
            <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-white text-xs shadow-[0_0_10px_rgba(124,58,237,0.4)]">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name || 'Pro User'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email || 'pro@genzppt.com'}</p>
            </div>
            <button onClick={handleLogout} className="text-muted-foreground hover:text-white p-1.5 transition-colors rounded-md hover:bg-white/10" title="Sign Out">
                 <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top bar */}
        <header className="h-16 border-b border-white/10 bg-background/50 backdrop-blur-md flex items-center justify-between px-8 flex-shrink-0 z-10">
          <div className="flex-1 max-w-md">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search presentations..." 
                className="w-full bg-black/40 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-muted-foreground hover:text-white transition-colors rounded-full hover:bg-white/5">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-secondary animate-pulse"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-accent to-secondary p-[2px] cursor-pointer hover:scale-105 transition-transform shadow-lg">
              <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=transparent`} alt="User" className="h-full w-full rounded-full bg-card" />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
