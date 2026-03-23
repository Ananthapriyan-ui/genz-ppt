
import { Outlet } from 'react-router-dom';

const EditorLayout = () => {
  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground flex flex-col font-sans">
      <Outlet />
    </div>
  );
};

export default EditorLayout;
