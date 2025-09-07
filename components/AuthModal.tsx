import React, { useState } from 'react';
import Button from './Button';
import { XCircleIcon, GoogleIcon, GitHubIcon, FacebookIcon } from './Icons';
import Spinner from './Spinner';
import { login, signUp, socialLogin } from '../services/authService';
import type { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

type SocialProvider = 'google' | 'github' | 'facebook';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [socialProviderLoading, setSocialProviderLoading] = useState<SocialProvider | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const authFn = isLoginMode ? login : signUp;
      const user = await authFn(email, password);
      onAuthSuccess(user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSocialLogin = async (provider: SocialProvider) => {
    setError(null);
    setSocialProviderLoading(provider);
    try {
        const user = await socialLogin(provider);
        onAuthSuccess(user);
    } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
        setSocialProviderLoading(null);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setError(null);
    setEmail('');
    setPassword('');
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full border border-slate-200 dark:border-gray-700 relative animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          aria-label="Close authentication modal"
        >
          <XCircleIcon className="w-8 h-8" />
        </button>
        
        <h3 id="auth-modal-title" className="text-3xl font-bold text-slate-900 dark:text-white mb-2 text-center">
          {isLoginMode ? 'Welcome Back' : 'Create Account'}
        </h3>
        <p className="text-slate-500 dark:text-gray-400 mb-8 text-center">
          {isLoginMode ? 'Log in to continue your masterpiece.' : 'Sign up to start enhancing your photos.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-gray-300">
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-slate-700 dark:text-gray-300">
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isLoginMode ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
              />
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600 dark:text-red-400 text-center">{error}</p>}

          <div>
            <Button type="submit" className="w-full" disabled={isLoading || !!socialProviderLoading}>
              {isLoading ? <Spinner className="w-5 h-5"/> : (isLoginMode ? 'Log In' : 'Create Account')}
            </Button>
          </div>
        </form>

        <div className="my-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white dark:bg-gray-800 px-2 text-slate-500 dark:text-gray-400">Or continue with</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleSocialLogin('google')}
            disabled={isLoading || !!socialProviderLoading}
            className="w-full inline-flex items-center justify-center font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-slate-200 text-slate-700 border border-slate-300 dark:border-transparent hover:bg-slate-50 dark:hover:bg-slate-300 focus:ring-orange-500"
          >
            {socialProviderLoading === 'google' ? <Spinner className="w-5 h-5"/> : <><GoogleIcon className="w-5 h-5 mr-3" /> Continue with Google</>}
          </button>
           <button
            onClick={() => handleSocialLogin('github')}
            disabled={isLoading || !!socialProviderLoading}
            className="w-full inline-flex items-center justify-center font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed bg-gray-800 text-white hover:bg-gray-900 focus:ring-gray-500"
          >
            {socialProviderLoading === 'github' ? <Spinner className="w-5 h-5"/> : <><GitHubIcon className="w-5 h-5 mr-3" /> Continue with GitHub</>}
          </button>
           <button
            onClick={() => handleSocialLogin('facebook')}
            disabled={isLoading || !!socialProviderLoading}
            className="w-full inline-flex items-center justify-center font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed bg-slate-700 text-white hover:bg-slate-800 focus:ring-slate-500"
          >
            {socialProviderLoading === 'facebook' ? <Spinner className="w-5 h-5"/> : <><FacebookIcon className="w-5 h-5 mr-3" /> Continue with Facebook</>}
          </button>
        </div>


        <p className="mt-6 text-center text-sm text-slate-500 dark:text-gray-400">
          {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
          <button onClick={toggleMode} className="font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 ml-1">
            {isLoginMode ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;