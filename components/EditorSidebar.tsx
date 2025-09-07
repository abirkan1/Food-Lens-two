import React, { useState, useRef } from 'react';
import BrandingKit from './BrandingKit';
import Spinner from './Spinner';
import Button from './Button';
import { CameraIcon, CheckCircleIcon, WandIcon } from './Icons';
import type { StyleOption, EnhancementStyle, BrandingOptions } from '../types';
import { generatePreviewWithGemini } from '../services/geminiService';

interface EditorSidebarProps {
  brandingOptions: BrandingOptions;
  setBrandingOptions: React.Dispatch<React.SetStateAction<BrandingOptions>>;
  bestViewSuggestion: string | null;
  handleFindBestView: () => void;
  isAnalyzingView: boolean;
  styles: StyleOption[];
  selectedStyle: EnhancementStyle | null;
  setSelectedStyle: React.Dispatch<React.SetStateAction<EnhancementStyle | null>>;
  customStyle: string;
  setCustomStyle: React.Dispatch<React.SetStateAction<string>>;
  creativityLevel: number;
  setCreativityLevel: React.Dispatch<React.SetStateAction<number>>;
  enhanceResolution: boolean;
  setEnhanceResolution: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading: boolean;
  originalFile: File | null;
}

const EditorSidebar: React.FC<EditorSidebarProps> = ({
  brandingOptions, setBrandingOptions,
  bestViewSuggestion, handleFindBestView, isAnalyzingView,
  styles, selectedStyle, setSelectedStyle,
  customStyle, setCustomStyle,
  creativityLevel, setCreativityLevel,
  enhanceResolution, setEnhanceResolution,
  isLoading, originalFile
}) => {
  const [previewStyle, setPreviewStyle] = useState<EnhancementStyle | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleMouseEnter = (styleId: EnhancementStyle) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = window.setTimeout(async () => {
      if (!originalFile || isPreviewLoading) return;
      
      setPreviewStyle(styleId);
      setIsPreviewLoading(true);
      setPreviewImage(null);
      setPreviewError(null);

      try {
        const imageUrl = await generatePreviewWithGemini(originalFile, styleId);
        setPreviewImage(imageUrl);
      } catch (error) {
        console.error("Failed to generate preview:", error);
        setPreviewError("Could not load preview.");
        setPreviewImage(null);
      } finally {
        setIsPreviewLoading(false);
      }
    }, 300); // 300ms delay
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setPreviewStyle(null);
    setPreviewImage(null);
    setIsPreviewLoading(false);
    setPreviewError(null);
  };
  
  const handleCustomStyleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCustomStyle(e.target.value);
    if (e.target.value) {
      setSelectedStyle(null);
    }
  };

  const handleStyleButtonClick = (styleId: EnhancementStyle) => {
    setSelectedStyle(styleId);
    setCustomStyle('');
  };

  return (
    <aside className="w-full md:sticky md:top-28 md:max-h-[calc(100vh-8rem)] md:overflow-y-auto space-y-8 pr-4 custom-scrollbar">
      {/* Branding Kit */}
      <BrandingKit options={brandingOptions} setOptions={setBrandingOptions} />

      {/* Step 1: Find Best View */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">1. Analyze Composition (Optional)</h3>
        <p className="text-sm text-slate-500 dark:text-gray-400">Let our AI find the most professional angle for your shot.</p>
        {bestViewSuggestion ? (
          <div className="bg-orange-100 dark:bg-orange-900/40 border border-orange-300 dark:border-orange-700 p-4 rounded-lg text-left animate-fade-in">
            <h4 className="font-bold text-sm text-orange-800 dark:text-orange-300">AI Recommendation:</h4>
            <p className="mt-1 text-sm text-slate-700 dark:text-gray-300 italic">"{bestViewSuggestion}"</p>
          </div>
        ) : (
          <Button onClick={handleFindBestView} disabled={isAnalyzingView} className="w-full">
            {isAnalyzingView ? <Spinner className="h-5 w-5" /> : <><CameraIcon className="w-5 h-5 mr-2"/> Analyze Composition</>}
          </Button>
        )}
      </div>

      {/* Step 2: Choose Style */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">2. Choose Your Style</h3>
        <p className="text-sm text-slate-500 dark:text-gray-400">Hover over a style to see a quick preview.</p>
        <div className="grid grid-cols-2 gap-3">
          {styles.map((style) => {
            const isSelected = selectedStyle === style.id;
            const Icon = style.icon;
            return (
              <div
                key={style.id}
                className="relative"
                onMouseEnter={() => handleMouseEnter(style.id)}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  onClick={() => handleStyleButtonClick(style.id)}
                  className={`w-full h-full p-4 rounded-lg border-2 transition-all duration-200 text-center group bg-white dark:bg-gray-800 ${isSelected ? 'border-orange-500 ring-2 ring-orange-500 shadow-lg shadow-orange-500/10' : 'border-slate-300 dark:border-gray-700 hover:border-orange-400 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-orange-500 dark:focus-visible:ring-orange-400 dark:focus-visible:ring-offset-slate-900'} ${isSelected && isLoading ? 'animate-pulse-glow' : ''}`}
                  aria-pressed={isSelected}
                >
                  <div className="relative z-10 flex flex-col items-center">
                    {isSelected && <div className="absolute -top-2 -right-2"><CheckCircleIcon className="w-5 h-5 text-orange-500 bg-white dark:bg-gray-800 rounded-full" /></div>}
                    <Icon className={`w-8 h-8 mb-2 transition-colors ${isSelected ? 'text-orange-600 dark:text-orange-400' : 'text-slate-500 dark:text-gray-400 group-hover:text-orange-500'}`} />
                    <p className="font-semibold text-sm text-slate-800 dark:text-gray-200">{style.name}</p>
                  </div>
                </button>

                 {previewStyle === style.id && (
                  <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-4 z-20 w-40 h-40 bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-slate-300 dark:border-gray-700 p-2 flex items-center justify-center animate-fade-in">
                    {isPreviewLoading && <Spinner />}
                    {previewImage && !isPreviewLoading && (
                      <img src={previewImage} alt={`${style.name} preview`} className="w-full h-full object-cover rounded-md" />
                    )}
                    {previewError && !isPreviewLoading && (
                        <div className="text-center text-xs text-red-500">{previewError}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="relative">
            <label htmlFor="custom-style" className="block text-sm font-medium text-slate-600 dark:text-gray-400 mb-2">Or Describe Your Own Style:</label>
            <textarea
                id="custom-style"
                value={customStyle}
                onChange={handleCustomStyleChange}
                placeholder="e.g., dark and moody, like a rustic Italian restaurant"
                rows={3}
                className={`form-input !py-2 !px-3 resize-none transition-all duration-200 rounded-lg ${customStyle && isLoading ? 'animate-pulse-glow !border-transparent !ring-0' : ''}`}
            />
            {!customStyle && <WandIcon className="absolute right-3 top-10 w-5 h-5 text-slate-400 dark:text-gray-500 pointer-events-none" />}
        </div>
      </div>
      
      {/* Step 3: Set AI Creativity */}
      <div className="space-y-4">
        <label htmlFor="creativity-slider" className="block text-lg font-bold text-slate-800 dark:text-gray-200">3. Set AI Creativity</label>
         <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-slate-200 dark:border-gray-700">
            <div className="relative h-12 flex items-center">
                <div className="absolute w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-full">
                    <div 
                        className="absolute h-2 bg-orange-600 rounded-full"
                        style={{ width: `${creativityLevel}%` }}
                    ></div>
                </div>
                <input
                    id="creativity-slider"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={creativityLevel}
                    onChange={(e) => setCreativityLevel(Number(e.target.value))}
                    className="w-full appearance-none bg-transparent cursor-pointer relative z-10"
                    aria-label="AI creativity level slider"
                />
                <div 
                    className="absolute bg-slate-800 dark:bg-gray-900 border border-orange-500/50 text-white text-sm font-bold px-3 py-1 rounded-md -translate-x-1/2 bottom-full mb-3 pointer-events-none transition-all duration-150 ease-out"
                    style={{ left: `calc(${creativityLevel}% * 0.96 + 2%)` }}
                >
                    {creativityLevel}%
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-orange-500/50"></div>
                </div>
            </div>
            <div className="flex justify-between text-xs text-slate-500 dark:text-gray-500 mt-2 px-1">
                <span>Faithful</span>
                <span>Creative</span>
            </div>
        </div>
      </div>

      {/* Step 4: Final Touches */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">4. Final Touches</h3>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-slate-200 dark:border-gray-700">
          <label htmlFor="resolution-toggle" className="flex items-center justify-between cursor-pointer">
            <div className="flex flex-col">
              <span className="font-semibold text-slate-800 dark:text-gray-200">High-Resolution Output</span>
              <span className="text-xs text-slate-500 dark:text-gray-400">Generates a larger, more detailed image. <span className="font-bold text-orange-600 dark:text-orange-400">(+1 Credit)</span></span>
            </div>
            <div className="relative inline-flex items-center">
              <input 
                type="checkbox" 
                id="resolution-toggle" 
                className="sr-only peer" 
                checked={enhanceResolution}
                onChange={() => setEnhanceResolution(prev => !prev)}
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 dark:peer-focus:ring-orange-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600"></div>
            </div>
          </label>
        </div>
      </div>
    </aside>
  );
};

export default EditorSidebar;
