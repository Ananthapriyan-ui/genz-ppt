

const ProfilePage = () => {
  return (
    <div className="text-white">
      <h1 className="text-3xl font-bold mb-6">Profile</h1>
      <div className="bg-card p-6 rounded-xl border border-white/10 glass-panel max-w-2xl">
        <div className="flex items-center gap-6 mb-8">
           <div className="h-24 w-24 rounded-full bg-gradient-primary p-1">
             <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=transparent" alt="Avatar" className="w-full h-full rounded-full bg-black" />
           </div>
           <div>
             <h2 className="text-2xl font-bold">Felix The User</h2>
             <p className="text-muted-foreground">felix@example.com</p>
             <span className="inline-block mt-2 bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-medium border border-primary/30">Free Plan</span>
           </div>
        </div>
        
        <div className="space-y-4">
          <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium border border-white/5">Edit Profile</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
