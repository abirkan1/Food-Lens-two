import React, { useState, useRef } from 'react';
import type { BrandingOptions } from '../types';
import { fileToDataUrl } from '../utils/fileUtils';
import { TagIcon, UploadIcon, XCircleIcon } from './Icons';
import Button from './Button';

interface BrandingKitProps {
  options: BrandingOptions;
  setOptions: React.Dispatch<React.SetStateAction<BrandingOptions>>;
}

const BrandingKit: React.FC<BrandingKitProps> = ({ options, setOptions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (file: File) => {
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await fileToDataUrl(file);
        setOptions(prev => ({ ...prev, logo: dataUrl }));
      } catch (error) {
        console.error("Error converting file to data URL:", error);
        alert("Could not read the logo file. Please try another one.");
      }
    } else {
      alert("Please upload a valid image file (e.g., JPG, PNG).");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleLogoUpload(files[0]);
    }
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOptions(prev => ({ ...prev, primaryColor: e.target.value }));
  };
  
  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOptions(prev => ({ ...prev, logo: null }));
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-gray-800/70 border border-slate-200 dark:border-gray-700 rounded-xl transition-all duration-300">
      <button 
        className="w-full flex justify-between items-center p-4 text-left" 
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
            <TagIcon className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">Branding Kit</h3>
        </div>
        <svg className={`w-5 h-5 text-slate-500 dark:text-gray-400 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="p-4 border-t border-slate-200 dark:border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* Logo Upload */}
          <div className="flex flex-col items-center">
            <h4 className="font-semibold text-md text-slate-700 dark:text-gray-300 mb-2">Logo</h4>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/webp"
              className="hidden"
              id="logo-upload"
            />
            {options.logo ? (
                <div className="relative group">
                    <div className="p-1 bg-slate-100 dark:bg-gray-900 rounded-lg border-2 border-dashed border-slate-300 dark:border-gray-600">
                        <img src={options.logo} alt="Logo Preview" className="h-20 w-20 object-contain" />
                    </div>
                    <button 
                        onClick={removeLogo} 
                        className="absolute -top-2 -right-2 p-1 bg-red-600 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove logo"
                    >
                        <XCircleIcon className="w-5 h-5" />
                    </button>
                </div>
            ) : (
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 border-slate-300 dark:border-gray-600 bg-slate-100/30 dark:bg-gray-800/30 hover:bg-slate-200/50 dark:hover:bg-gray-700/50"
                >
                    <UploadIcon className="w-6 h-6 mb-1 text-slate-500 dark:text-gray-400"/>
                    <span className="text-xs text-center text-slate-600 dark:text-gray-400">Upload Logo</span>
                </button>
            )}
          </div>
          
          {/* Color Picker */}
          <div className="flex flex-col items-center">
            <h4 className="font-semibold text-md text-slate-700 dark:text-gray-300 mb-2">Brand Color</h4>
            <div className="relative">
              <input
                type="color"
                value={options.primaryColor}
                onChange={handleColorChange}
                className="w-20 h-20 p-0 border-none appearance-none cursor-pointer rounded-full"
                style={{ backgroundColor: 'transparent' }}
                aria-label="Primary brand color picker"
              />
              <div className="absolute inset-0 rounded-full pointer-events-none border-4 border-slate-300 dark:border-gray-700" style={{ boxShadow: `0 0 8px ${options.primaryColor}` }}></div>
            </div>
            <p className="mt-2 text-sm font-mono text-slate-500 dark:text-gray-400">{options.primaryColor.toUpperCase()}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandingKit;