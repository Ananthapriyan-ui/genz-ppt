
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <div className="text-[150px] font-bold leading-none bg-clip-text text-transparent bg-gradient-to-br from-primary via-secondary to-accent mb-4 blur-[2px] hover:blur-none transition-all duration-500 cursor-default">404</div>
      <h1 className="text-3xl font-bold text-white mb-2">Slide Not Found</h1>
      <p className="text-muted-foreground mb-8 max-w-md">Looks like this presentation doesn't exist. Let's get you back to creating something amazing.</p>
      <Link to="/" className="bg-gradient-primary text-white font-semibold py-3 px-8 rounded-full hover:scale-105 transition-transform">
        Back to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
