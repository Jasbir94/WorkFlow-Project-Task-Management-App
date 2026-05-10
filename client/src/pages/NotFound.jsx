import { Link } from 'react-router-dom';
import { Workflow, Home } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center p-4">
    <div className="text-center">
      <div className="w-20 h-20 bg-primary-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
        <Workflow className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-8xl font-black text-white mb-2">404</h1>
      <p className="text-xl text-slate-300 mb-2">Page Not Found</p>
      <p className="text-slate-400 text-sm mb-8">The page you're looking for doesn't exist or was moved.</p>
      <Link to="/" className="btn-primary inline-flex text-base px-6 py-3">
        <Home className="w-5 h-5" /> Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
