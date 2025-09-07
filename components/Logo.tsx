
import React from 'react';

type LogoProps = React.SVGProps<SVGSVGElement>;

const Logo: React.FC<LogoProps> = (props) => (
  <svg {...props} viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lensGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fb923c" /> {/* tailwind orange-400 */}
        <stop offset="100%" stopColor="#f97316" /> {/* tailwind orange-500 */}
      </linearGradient>
    </defs>
    
    {/* Camera Body */}
    <path 
      d="M95 70H5C2.2 70 0 67.8 0 65V25C0 22.2 2.2 20 5 20H25L35 5H65L75 20H95C97.8 20 100 22.2 100 25V65C100 67.8 97.8 70 95 70Z" 
      fill="#14532d" // tailwind green-900
    />
    
    {/* Lens */}
    <circle cx="50" cy="45" r="28" fill="white" />
    <circle cx="50" cy="45" r="24" fill="url(#lensGradient)" />
    
    {/* Fork inside lens, rotated slightly */}
    <g transform="rotate(10 50 45)">
      <path 
        d="M50 32 C50 30, 52 28, 54 28 C56 28, 58 30, 58 32 V40 H42 V32 C42 30, 44 28, 46 28 C48 28, 50 30, 50 32 M50,42 V58 M46,42 V58 M54,42 V58"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </svg>
);

export default Logo;