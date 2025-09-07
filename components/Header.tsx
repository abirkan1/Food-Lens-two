import React from 'react';
import CreditsDisplay from './CreditsDisplay';
import Logo from './Logo';
import Button from './Button';
import ProfileDropdown from './ProfileDropdown';
import { SunIcon, MoonIcon } from './Icons';
import type { User } from '../types';

interface HeaderProps {
  credits: number;
  onGetMore: () => void;
  showCredits: boolean;
  onAuthClick: () => void;
  currentUser: User | null;
  onLogout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isLanding: boolean;
}

const Header: React.FC<HeaderProps> = ({ credits, onGetMore, showCredits, onAuthClick, currentUser, onLogout, theme, toggleTheme, isLanding }) => {
  return (
    <header className="sticky top-0 z-50 w-full bg-gray-50/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <a href="/" aria-label="Food Lens AI Home">
              <Logo className="w-14 h-14" />
            </a>
            <div className="hidden md:block">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Food Lens AI
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                See Your Food in a New Light.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
                onClick={toggleTheme} 
                className="p-2 rounded-full transition-colors duration-300 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:focus:ring-offset-slate-900 dark:focus:ring-orange-400"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
            </button>
            {showCredits && currentUser && (
                <CreditsDisplay credits={credits} onGetMore={onGetMore} />
            )}
            {isLanding && (
                <nav className="hidden md:flex items-center gap-6 text-md font-medium">
                    <a href="#why-it-matters" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Why It Matters</a>
                    <a href="#features" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Features</a>
                    <a href="#cta" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Get Started</a>
                </nav>
            )}
            {currentUser ? (
                <ProfileDropdown userEmail={currentUser.email} onLogout={onLogout} />
            ) : (
                <Button onClick={onAuthClick}>Login / Sign Up</Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
