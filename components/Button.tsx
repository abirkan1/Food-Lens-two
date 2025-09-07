import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  href?: string;
}

const Button: React.FC<ButtonProps> = ({ children, className, variant = 'primary', href, ...props }) => {
  const baseClasses = "inline-flex items-center justify-center font-semibold py-3 px-6 rounded-lg shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:scale-95";

  const variantClasses = {
    primary: "bg-gradient-to-br from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 focus:ring-orange-500 dark:focus:ring-orange-400 shadow-orange-500/20 hover:shadow-md hover:shadow-orange-500/30",
    secondary: "bg-white/80 text-slate-800 border border-slate-300/80 hover:bg-slate-50 focus:ring-slate-400 dark:bg-slate-800/50 dark:text-slate-200 dark:border-slate-700/80 dark:hover:bg-slate-800 focus:dark:ring-slate-500 backdrop-blur-sm"
  };

  if (href) {
    return (
      <a
        href={href}
        className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
