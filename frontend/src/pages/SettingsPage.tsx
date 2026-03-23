

const SettingsPage = () => {
  return (
    <div className="text-white">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="bg-card p-6 rounded-xl border border-white/10 glass-panel max-w-2xl space-y-6">
        <div>
           <h3 className="text-lg font-medium mb-2">Editor Preferences</h3>
           <div className="space-y-4">
              <label className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                <span>Default Slide Count</span>
                <select className="bg-black text-white border border-white/20 rounded p-1">
                  <option>5 Slides</option>
                  <option>10 Slides</option>
                  <option>15 Slides</option>
                </select>
              </label>
              
              <label className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                <span>Default Tone</span>
                <select className="bg-black text-white border border-white/20 rounded p-1">
                  <option>Professional</option>
                  <option>Creative</option>
                  <option>Casual</option>
                </select>
              </label>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
