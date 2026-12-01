import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../Icon';

type ActiveView = 'home' | 'schools';

interface PublicNavProps {
  activeView: ActiveView;
  onSetView: (view: ActiveView) => void;
  onScrollTo: (sectionId: string) => void;
}

const PublicNav: React.FC<PublicNavProps> = ({ activeView, onSetView, onScrollTo }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkCls = (view: ActiveView) =>
    `text-sm font-bold relative group nav-link ${
      activeView === view
        ? 'text-rose-900'
        : 'text-slate-600 hover:text-rose-900 transition-colors'
    }`;

  const indicator = (view: ActiveView) =>
    `absolute -bottom-1 left-0 w-full h-[2px] bg-rose-900 origin-left transition-transform ${
      activeView === view ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
    }`;

  return (
    <nav className="fixed top-0 w-full z-50 transition-all duration-300 py-2.5 sm:py-4">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 max-w-7xl">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-xl border border-white/40 rounded-full px-4 sm:px-6 py-2 sm:py-3 shadow-glass">
          <img
            src="logo_nav.png"
            alt="SkulCredit"
            className="h-10 sm:h-14 w-auto cursor-pointer object-contain"
            onClick={() => onSetView('home')}
          />
          <div className="hidden md:flex items-center gap-7 lg:gap-8">
            <button onClick={() => onSetView('home')} className={linkCls('home')}>
              For parent <span className={indicator('home')} />
            </button>
            <button onClick={() => onSetView('schools')} className={linkCls('schools')}>
              For schools <span className={indicator('schools')} />
            </button>
            <button onClick={() => onScrollTo('how-it-works')} className="text-sm font-medium text-slate-600 hover:text-rose-900 transition-colors relative group">
              How it works <span className="absolute -bottom-1 left-0 w-full h-[2px] bg-rose-900 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>
            <button onClick={() => onScrollTo('about')} className="text-sm font-medium text-slate-600 hover:text-rose-900 transition-colors relative group">
              About us <span className="absolute -bottom-1 left-0 w-full h-[2px] bg-rose-900 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>
            <button onClick={() => onScrollTo('faq')} className="text-sm font-medium text-slate-600 hover:text-rose-900 transition-colors relative group">
              FAQ <span className="absolute -bottom-1 left-0 w-full h-[2px] bg-rose-900 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/auth"
              className="inline-block bg-rose-900 text-white text-xs sm:text-sm font-bold px-4 sm:px-6 py-2 sm:py-2.5 rounded-full shadow-lg hover:bg-rose-800 transition-colors whitespace-nowrap"
            >
              Get Started
            </Link>
            <button
              className="md:hidden p-1.5 text-slate-700"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-20 px-6 flex flex-col gap-5">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute top-5 right-5 p-2 bg-slate-100 rounded-full"
            aria-label="Close menu"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
          <button onClick={() => { onSetView('home'); setMobileOpen(false); }} className="text-lg font-bold text-slate-900 text-left">For parent</button>
          <button onClick={() => { onSetView('schools'); setMobileOpen(false); }} className="text-lg font-bold text-slate-900 text-left">For schools</button>
          <button onClick={() => { onScrollTo('how-it-works'); setMobileOpen(false); }} className="text-lg font-semibold text-slate-600 text-left">How it works</button>
          <button onClick={() => { onScrollTo('about'); setMobileOpen(false); }} className="text-lg font-semibold text-slate-600 text-left">About us</button>
          <button onClick={() => { onScrollTo('faq'); setMobileOpen(false); }} className="text-lg font-semibold text-slate-600 text-left">FAQ</button>
          <div className="h-px bg-slate-100 my-1" />
          <Link to="/auth" onClick={() => setMobileOpen(false)} className="w-full py-3.5 bg-rose-900 text-white rounded-xl font-bold text-base text-center">
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
};

export default PublicNav;
