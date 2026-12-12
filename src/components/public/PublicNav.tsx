import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { BrandMark } from '../ui/BrandMark';
import { ArrowRight } from 'lucide-react';

export const PublicNav: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { session } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Zone 1: Brand logo and wordmark */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-3 cursor-pointer text-left focus:outline-none group"
        >
          <BrandMark className="w-9 h-9" />
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900 block leading-tight">
              ACI-SAMBHASYA
            </span>
            <span className="text-[10px] text-blue-600 tracking-wider font-semibold block leading-none">
              ACI-SAMBHASYA
            </span>
          </div>
        </button>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`hover:text-slate-900 transition-colors cursor-pointer ${
              currentPath === '/' ? 'text-slate-900 font-semibold' : ''
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => navigate('/aci-sambhasya')}
            className={`hover:text-slate-900 transition-colors cursor-pointer ${
              currentPath === '/aci-sambhasya' ? 'text-teal-800 font-semibold' : ''
            }`}
          >
            ACI-SAMBHASYA
          </button>
          <button
            type="button"
            onClick={() => navigate('/enterprise')}
            className={`hover:text-slate-900 transition-colors cursor-pointer ${
              currentPath === '/enterprise' ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            Enterprise Solutions
          </button>
          <button
            type="button"
            onClick={() => navigate('/clinical-safety')}
            className={`hover:text-slate-900 transition-colors cursor-pointer ${
              currentPath === '/clinical-safety' ? 'text-emerald-700 font-semibold' : ''
            }`}
          >
            Clinical Safety
          </button>
          <button
            type="button"
            onClick={() => navigate('/about')}
            className={`hover:text-slate-900 transition-colors cursor-pointer ${
              currentPath === '/about' ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            About Us
          </button>
        </nav>

        {/* Zone 3: Primary Workspace Action */}
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => {
              if (session.isAuthenticated) {
                navigate('/app/dashboard');
              } else {
                navigate('/login');
              }
            }}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-4 py-2 shadow-sm shadow-blue-500/20 cursor-pointer"
          >
            Enter Workspace
          </Button>
        </div>
      </div>
    </header>
  );
};
