
import React from 'react';
import { CoinIcon } from './Icons';
import Button from './Button';

interface CreditsDisplayProps {
  credits: number;
  onGetMore: () => void;
}

const CreditsDisplay: React.FC<CreditsDisplayProps> = ({ credits, onGetMore }) => {
  return (
    <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm border border-slate-200/80 dark:bg-gray-800/50 dark:border-gray-700/50 rounded-full p-2 pr-4 shadow-md">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-orange-500/10 rounded-full">
            <CoinIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" />
        </div>
        <div className="text-left">
            <span className="text-lg font-bold text-slate-800 dark:text-white">{credits}</span>
            <span className="text-sm text-slate-500 dark:text-gray-400 block -mt-1">Credits left</span>
        </div>
      </div>
      <Button onClick={onGetMore} variant="secondary" className="!py-2 !px-4 text-sm rounded-full">
        Get More
      </Button>
    </div>
  );
};

export default CreditsDisplay;