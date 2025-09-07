

import React, { useState } from 'react';
import Button from './Button';
import { DownloadIcon, XCircleIcon, ArrowCounterClockwiseIcon, RotateClockwiseIcon, SquareIcon, PortraitIcon, StoryIcon, LandscapeIcon, DocumentTextIcon, MegaphoneIcon, ClipboardIcon, SparklesIcon, CoinIcon, StarIcon, XIcon, FacebookIcon, PinterestIcon, LinkIcon, InstagramIcon, SwatchesIcon, ShareNodesIcon } from './Icons';
import type { ImageFilter, FilterOption, AspectRatioPreset, GeneratedTextContent, BrandingOptions } from '../types';
import { generateTextForImage } from '../services/geminiService';
import Spinner from './Spinner';

interface ImageComparatorProps {
  original: string;
  enhanced: string;
  text: string | null;
  onReset: () => void;
  fileName?: string;
  credits: number;
  setCredits: React.Dispatch<React.SetStateAction<number>>;
  onGetMoreCredits: () => void;
  brandingOptions: BrandingOptions;
}

// Helper to linearly interpolate between two values
const lerp = (start: number, end: number, amount: number): number => {
  return start * (1 - amount) + end * amount;
};

const filterOptions: FilterOption[] = [
  {
    id: 'vintage',
    label: 'Vintage',
    description: 'Adds a warm, aged, and nostalgic feel.',
    filter: {
      name: 'Vintage',
      intensity: (v) => {
        const t = v / 100;
        return `sepia(${lerp(0, 0.6, t)}) saturate(${lerp(1, 1.5, t)}) contrast(${lerp(1, 0.9, t)}) brightness(${lerp(1, 1.05, t)})`;
      },
    },
  },
  {
    id: 'grayscale',
    label: 'Grayscale',
    description: 'Converts the image to classic monochrome.',
    filter: {
      name: 'Grayscale',
      intensity: (v) => `grayscale(${v / 100})`,
    },
  },
  {
    id: 'sepia',
    label: 'Sepia',
    description: 'Adds a reddish-brown tone for an antique look.',
    filter: {
      name: 'Sepia',
      intensity: (v) => `sepia(${v / 100})`,
    },
  },
  {
    id: 'invert',
    label: 'Invert',
    description: 'Inverts the colors of the image.',
    filter: {
      name: 'Invert',
      intensity: (v) => `invert(${v / 100})`,
    },
  },
  {
    id: 'warm',
    label: 'Warm Glow',
    description: 'Creates a cozy, golden-hour radiance.',
    filter: {
      name: 'Warm Glow',
      intensity: (v) => {
        const t = v / 100;
        return `sepia(${lerp(0, 0.4, t)}) saturate(${lerp(1, 1.2, t)}) contrast(${lerp(1, 0.95, t)})`;
      },
    },
  },
  {
    id: 'cool',
    label: 'Cool Tones',
    description: 'Adds a crisp, blueish tint for a modern look.',
    filter: {
      name: 'Cool Tones',
      intensity: (v) => {
        const t = v / 100;
        return `contrast(${lerp(1, 1.1, t)}) saturate(${lerp(1, 0.85, t)}) sepia(${lerp(0, 0.15, t)})`;
      },
    },
  },
  {
    id: 'vivid',
    label: 'Vivid',
    description: 'Slightly boosts saturation and contrast for more vibrant colors.',
    filter: {
      name: 'Vivid',
      intensity: (v) => {
        const t = v / 100;
        return `saturate(${lerp(1, 1.4, t)}) contrast(${lerp(1, 1.1, t)})`;
      },
    },
  },
];

const aspectRatioPresets: AspectRatioPreset[] = [
  { id: 'square', label: 'Square', description: '1:1 - For Instagram Posts', aspectRatio: 1 / 1, icon: SquareIcon },
  { id: 'portrait', label: 'Portrait', description: '4:5 - For Instagram Feed', aspectRatio: 4 / 5, icon: PortraitIcon },
  { id: 'story', label: 'Story', description: '9:16 - Perfect for Instagram Stories, Reels, and TikTok.', aspectRatio: 9 / 16, icon: StoryIcon },
  { id: 'landscape', label: 'Landscape', description: '16:9 - For X/Twitter & Banners', aspectRatio: 16 / 9, icon: LandscapeIcon },
];

type Template = 'new-dish' | 'special-offer';
type ActiveTab = 'content' | 'adjust' | 'share';

interface TabButtonProps {
    label: string;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon: Icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
            isActive
                ? 'bg-orange-600 text-white focus:ring-white'
                : 'text-slate-500 hover:bg-slate-200 dark:text-gray-400 dark:hover:bg-gray-700 focus:ring-orange-500 dark:focus:ring-orange-400'
        }`}
    >
        <Icon className="w-5 h-5" />
        {label}
    </button>
);


const ImageComparator: React.FC<ImageComparatorProps> = ({ original, enhanced, text, onReset, fileName = 'enhanced-image.png', credits, setCredits, onGetMoreCredits, brandingOptions }) => {
  const [selectedFilter, setSelectedFilter] = useState<ImageFilter | null>(null);
  const [filterIntensity, setFilterIntensity] = useState<number>(100);
  const [hue, setHue] = useState<number>(0);
  const [saturation, setSaturation] = useState<number>(100);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatioPreset | null>(null);
  const [showDownloadConfirm, setShowDownloadConfirm] = useState<boolean>(false);
  const [isGeneratingText, setIsGeneratingText] = useState<boolean>(false);
  const [generatedText, setGeneratedText] = useState<GeneratedTextContent | null>(null);
  const [textError, setTextError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('content');
  const [showInstagramModal, setShowInstagramModal] = useState<boolean>(false);

  const handleSelectFilter = (filter: ImageFilter) => {
    if (selectedFilter?.name !== filter.name) {
      setFilterIntensity(100);
    }
    setSelectedFilter(filter);
  };

  const clearFilter = () => setSelectedFilter(null);
  
  const resetAdjustments = () => {
    setHue(0);
    setSaturation(100);
    setBrightness(100);
    setContrast(100);
    setRotation(0);
    setSelectedAspectRatio(null);
    setSelectedTemplate(null);
    clearFilter();
  };

  const handleRotate = (degrees: number) => {
    setRotation((prevRotation) => (prevRotation + degrees + 360) % 360);
  };

  const handleGenerateText = async () => {
    if (credits <= 0) {
      setTextError("You need at least 1 credit to generate content.");
      onGetMoreCredits();
      return;
    }

    setIsGeneratingText(true);
    setTextError(null);
    setGeneratedText(null);
    setCredits(prev => prev - 1);

    try {
      const result = await generateTextForImage(enhanced);
      setGeneratedText(result);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setTextError(errorMessage);
      setCredits(prev => prev + 1); // Refund credit
    } finally {
      setIsGeneratingText(false);
    }
  };

  const handleCopyToClipboard = (textToCopy: string, id: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleShare = (platform: 'facebook' | 'x' | 'pinterest') => {
    const shareUrl = window.location.href;
    const shareText = "Check out this amazing photo I enhanced with Food Lens AI!";
    let url = '';

    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
        break;
      case 'x':
        url = `https://twitter.com/intent/post?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
        break;
      case 'pinterest':
        url = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(enhanced)}&description=${encodeURIComponent(shareText)}`;
        break;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const colorCorrectionFilter = `hue-rotate(${hue}deg) saturate(${saturation}%) brightness(${brightness}%) contrast(${contrast}%)`;
  const activeFilter = selectedFilter ? selectedFilter.intensity(filterIntensity) : '';
  const combinedFilter = `${activeFilter} ${colorCorrectionFilter}`.trim();

  const proceedWithDownload = () => {
    const link = document.createElement('a');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
        link.href = enhanced;
        const name = fileName?.substring(0, fileName.lastIndexOf('.')) || 'enhanced';
        link.download = `${name}-glow.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShowDownloadConfirm(false);
        return;
    }

    const mainImage = new Image();
    mainImage.crossOrigin = 'anonymous';

    mainImage.onload = () => {
        let sx = 0, sy = 0, sWidth = mainImage.width, sHeight = mainImage.height;

        if (selectedAspectRatio) {
            const originalRatio = mainImage.width / mainImage.height;
            const targetRatio = selectedAspectRatio.aspectRatio;
            if (originalRatio > targetRatio) {
                sWidth = mainImage.height * targetRatio;
                sx = (mainImage.width - sWidth) / 2;
            } else {
                sHeight = mainImage.width / targetRatio;
                sy = (mainImage.height - sHeight) / 2;
            }
        }
        
        const outputWidth = sWidth;
        const outputHeight = sHeight;
        const isSideways = rotation === 90 || rotation === 270;
        canvas.width = isSideways ? outputHeight : outputWidth;
        canvas.height = isSideways ? outputWidth : outputHeight;

        ctx.filter = combinedFilter || 'none';
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rotation * (Math.PI / 180));
        ctx.drawImage(mainImage, sx, sy, sWidth, sHeight, -outputWidth / 2, -outputHeight / 2, outputWidth, outputHeight);
        ctx.filter = 'none';

        const drawBranding = () => {
            ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transformations for branding
            if (selectedTemplate) {
                const bannerHeight = canvas.height * 0.1;
                ctx.fillStyle = brandingOptions.primaryColor;
                ctx.globalAlpha = 0.9;
                ctx.fillRect(0, canvas.height * 0.05, canvas.width, bannerHeight);
                ctx.globalAlpha = 1.0;
                
                ctx.fillStyle = 'white';
                const fontSize = bannerHeight * 0.5;
                ctx.font = `bold ${fontSize}px 'Poppins', sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                let text = selectedTemplate === 'new-dish' ? 'NEW DISH ALERT!' : 'SPECIAL OFFER!';
                ctx.fillText(text, canvas.width / 2, canvas.height * 0.05 + bannerHeight / 2);
            }

            if (brandingOptions.logo) {
                const logoImage = new Image();
                logoImage.crossOrigin = 'anonymous';
                logoImage.onload = () => {
                    const logoSize = Math.min(canvas.width, canvas.height) * 0.15;
                    const margin = logoSize * 0.1;
                    ctx.drawImage(logoImage, canvas.width - logoSize - margin, canvas.height - logoSize - margin, logoSize, logoSize);
                    finalizeDownload();
                };
                logoImage.src = brandingOptions.logo;
            } else {
                finalizeDownload();
            }
        };

        const finalizeDownload = () => {
            link.href = canvas.toDataURL('image/png');
            const name = fileName?.substring(0, fileName.lastIndexOf('.')) || 'enhanced';
            const templateName = selectedTemplate ? `-${selectedTemplate}` : '';
            link.download = `${name}-glow${templateName}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
        
        drawBranding();
    };
    mainImage.src = enhanced;
    setShowDownloadConfirm(false);
  };

  const handleDownload = () => setShowDownloadConfirm(true);
  
  const renderTemplatePreview = () => {
    if(!selectedTemplate) return null;

    const bannerText = selectedTemplate === 'new-dish' ? 'NEW DISH ALERT!' : 'SPECIAL OFFER!';
    return (
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden rounded-lg flex items-center justify-center">
        <div className="absolute inset-0" style={{ transform: `rotate(${rotation}deg)`}}>
            <div 
              className="absolute top-[5%] left-0 w-full p-2 text-center text-white font-bold text-xl" 
              style={{ backgroundColor: `${brandingOptions.primaryColor}E6` }}
            >
              {bannerText}
            </div>
            
            {brandingOptions.logo && (
              <img 
                src={brandingOptions.logo} 
                alt="Restaurant Logo"
                className="absolute bottom-[2%] right-[2%] w-[15%] h-auto"
              />
            )}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col items-center gap-8 animate-fade-in">
      {showDownloadConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full text-center border border-slate-200 dark:border-gray-700 animate-modal-in">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Confirm Download</h3>
            <p className="text-slate-500 dark:text-gray-400 mb-6">Download the image with all current adjustments, filters, and branding applied?</p>
            <div className="flex justify-center gap-4">
              <Button onClick={() => setShowDownloadConfirm(false)} variant="secondary">Cancel</Button>
              <Button onClick={proceedWithDownload}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
      
      {showInstagramModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full text-center border border-slate-200 dark:border-gray-700 animate-modal-in">
                <div className="flex justify-center mb-4">
                    <InstagramIcon className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Share on Instagram</h3>
                <p className="text-slate-500 dark:text-gray-400 mb-6">
                    To share on Instagram, please download the image first. Direct sharing from websites isn't supported, but you can easily upload your new image from your device's gallery in the Instagram app.
                </p>
                <div className="flex flex-col gap-4">
                    <Button onClick={() => {
                        proceedWithDownload();
                        setShowInstagramModal(false);
                    }}>
                        <DownloadIcon className="w-5 h-5 mr-2" />
                        Download and Continue
                    </Button>
                    <Button onClick={() => setShowInstagramModal(false)} variant="secondary">Cancel</Button>
                </div>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <div className="flex flex-col items-center">
          <h2 className="text-2xl font-bold mb-4 text-slate-500 dark:text-gray-400">Original</h2>
          <img src={original} alt="Original" className="rounded-lg shadow-lg w-full h-auto object-contain border-2 border-slate-300 dark:border-gray-700" />
        </div>
        <div className="flex flex-col items-center">
          <h2 className="text-2xl font-bold mb-4 text-orange-600 dark:text-orange-400">Enhanced</h2>
          <div className="relative w-full">
             <img
              src={enhanced}
              alt="Enhanced"
              className="rounded-lg shadow-2xl shadow-orange-900/10 dark:shadow-orange-500/20 w-full h-auto object-contain border-2 border-orange-500 transition-all duration-300"
              style={{ 
                filter: combinedFilter || 'none',
                transform: `rotate(${rotation}deg)`
              }}
            />
            {renderTemplatePreview()}
          </div>
        </div>
      </div>
      
      {text && (
        <div className="w-full max-w-4xl mt-4 p-4 bg-slate-100 dark:bg-gray-800 rounded-lg border border-slate-200 dark:border-gray-700">
            <p className="text-slate-600 dark:text-gray-300 italic">
                <span className="font-bold text-orange-600 dark:text-orange-400">AI Note:</span> "{text}"
            </p>
        </div>
      )}

      {/* Toolkit Section */}
      <div className="w-full max-w-4xl p-2 sm:p-6 bg-slate-100/70 dark:bg-gray-800/70 rounded-xl border border-slate-200 dark:border-gray-700">
        <div className="flex justify-center p-2 mb-4">
            <div className="flex items-center gap-2 bg-slate-200/70 dark:bg-gray-900/50 rounded-lg p-1">
                <TabButton label="Content" icon={MegaphoneIcon} isActive={activeTab === 'content'} onClick={() => setActiveTab('content')} />
                <TabButton label="Adjust" icon={SwatchesIcon} isActive={activeTab === 'adjust'} onClick={() => setActiveTab('adjust')} />
                <TabButton label="Share" icon={ShareNodesIcon} isActive={activeTab === 'share'} onClick={() => setActiveTab('share')} />
            </div>
        </div>

        {/* Content Tab */}
        {activeTab === 'content' && (
            <div className="p-2 sm:p-4 animate-fade-in">
                <h3 className="text-xl font-bold text-center mb-2 text-slate-800 dark:text-gray-200">Content Toolkit</h3>
                <p className="text-center text-slate-500 dark:text-gray-400 mb-6">Your image is ready. Now, let's create the words to match.</p>
                
                {!generatedText && (
                  <div className="text-center">
                    <Button onClick={handleGenerateText} disabled={isGeneratingText}>
                      {isGeneratingText ? (
                        <><Spinner className="w-5 h-5" /> <span className="ml-2">AI is writing...</span></>
                      ) : (
                        <><SparklesIcon className="w-5 h-5 mr-2" /> Generate Descriptions & Captions (1 Credit)</>
                      )}
                    </Button>
                  </div>
                )}
                
                {textError && !isGeneratingText && (
                  <div className="text-center mt-4 bg-red-100/50 dark:bg-red-900/30 border border-red-500/20 p-3 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-300">{textError}</p>
                    {textError.includes('credit') && <Button onClick={onGetMoreCredits} className="mt-4 !py-2"><CoinIcon className="w-5 h-5 mr-2" />Get More Credits</Button>}
                  </div>
                )}

                {generatedText && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-slate-200 dark:border-gray-700"><div className="flex items-center gap-3 mb-3"><DocumentTextIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" /><h4 className="text-lg font-bold text-slate-900 dark:text-white">Menu Description</h4></div><p className="text-slate-600 dark:text-gray-300 text-sm mb-4 whitespace-pre-line">{generatedText.menuDescription}</p><Button onClick={() => handleCopyToClipboard(generatedText.menuDescription, 'menu')} variant="secondary" className="w-full !py-2 text-sm"><ClipboardIcon className="w-4 h-4 mr-2" />{copied === 'menu' ? 'Copied!' : 'Copy'}</Button></div>
                    <div className="bg-white dark:bg-gray-900/50 p-4 rounded-lg border border-slate-200 dark:border-gray-700"><div className="flex items-center gap-3 mb-3"><MegaphoneIcon className="w-6 h-6 text-orange-600 dark:text-orange-400" /><h4 className="text-lg font-bold text-slate-900 dark:text-white">Social Media Post</h4></div><p className="text-slate-600 dark:text-gray-300 text-sm mb-4 whitespace-pre-line">{generatedText.socialMediaCaption}</p><Button onClick={() => handleCopyToClipboard(generatedText.socialMediaCaption, 'social')} variant="secondary" className="w-full !py-2 text-sm"><ClipboardIcon className="w-4 h-4 mr-2" />{copied === 'social' ? 'Copied!' : 'Copy'}</Button></div>
                  </div>
                )}
            </div>
        )}

        {/* Adjust Tab */}
        {activeTab === 'adjust' && (
            <div className="p-2 sm:p-4 space-y-8 animate-fade-in">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-gray-200">Adjust & Refine</h3>
                    <Button onClick={resetAdjustments} variant="secondary" className="!py-2 !px-4 text-sm"><ArrowCounterClockwiseIcon className="w-4 h-4 mr-2" />Reset All</Button>
                </div>
                
                {/* Filters */}
                <div>
                  <h4 className="text-lg font-semibold text-slate-600 dark:text-gray-300 mb-4">Creative Filters</h4>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    {filterOptions.map(({ id, label, filter }) => <Button key={id} onClick={() => handleSelectFilter(filter)} variant={selectedFilter?.name === filter.name ? 'primary' : 'secondary'} className="capitalize !py-2 !px-4 text-sm">{label}</Button>)}
                    {selectedFilter && <button onClick={clearFilter} className="p-2 rounded-full text-slate-500 dark:text-gray-400 hover:bg-slate-300 dark:hover:bg-gray-700" aria-label="Clear filter"><XCircleIcon className="w-6 h-6" /></button>}
                  </div>
                  {selectedFilter && <div className="w-full max-w-sm mx-auto"><label htmlFor="filter-intensity-slider" className="block text-sm font-medium text-slate-500 dark:text-gray-400 mb-2 flex justify-between"><span>{selectedFilter.name} Intensity</span><span>{filterIntensity}%</span></label><input id="filter-intensity-slider" type="range" min="0" max="100" value={filterIntensity} onChange={(e) => setFilterIntensity(Number(e.target.value))} className="w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" /></div>}
                </div>
                
                {/* Color Correction */}
                <div>
                    <h4 className="text-lg font-semibold text-slate-600 dark:text-gray-300 mb-4">Color & Lighting</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                        <div><label htmlFor="hue-slider" className="block text-sm font-medium text-slate-500 dark:text-gray-400 mb-2 flex justify-between"><span>Hue</span><span>{hue}</span></label><input id="hue-slider" type="range" min="-90" max="90" value={hue} onChange={(e) => setHue(Number(e.target.value))} className="w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" /></div>
                        <div><label htmlFor="saturation-slider" className="block text-sm font-medium text-slate-500 dark:text-gray-400 mb-2 flex justify-between"><span>Saturation</span><span>{saturation}%</span></label><input id="saturation-slider" type="range" min="0" max="200" value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" /></div>
                        <div><label htmlFor="brightness-slider" className="block text-sm font-medium text-slate-500 dark:text-gray-400 mb-2 flex justify-between"><span>Brightness</span><span>{brightness}%</span></label><input id="brightness-slider" type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" /></div>
                        <div><label htmlFor="contrast-slider" className="block text-sm font-medium text-slate-500 dark:text-gray-400 mb-2 flex justify-between"><span>Contrast</span><span>{contrast}%</span></label><input id="contrast-slider" type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full h-2 bg-slate-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer" /></div>
                    </div>
                </div>

                {/* Transform */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                      <h4 className="text-lg font-semibold text-slate-600 dark:text-gray-300 mb-4">Rotate & Crop</h4>
                      <div className="flex items-center gap-2">
                          <Button onClick={() => handleRotate(-90)} variant="secondary" aria-label="Rotate counter-clockwise" className="flex-grow"><RotateClockwiseIcon className="w-5 h-5 transform -scale-x-100 mr-2" />Left</Button>
                          <Button onClick={() => handleRotate(90)} variant="secondary" aria-label="Rotate clockwise" className="flex-grow"><RotateClockwiseIcon className="w-5 h-5 mr-2" />Right</Button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-4">
                          {aspectRatioPresets.map((preset) => <button key={preset.id} onClick={() => setSelectedAspectRatio(preset)} className={`p-2 rounded-lg transition-colors duration-200 ${selectedAspectRatio?.id === preset.id ? 'bg-orange-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'}`} aria-label={preset.label}><preset.icon className="w-5 h-5" /></button>)}
                          {selectedAspectRatio && <button onClick={() => setSelectedAspectRatio(null)} className="p-2 rounded-full text-slate-500 hover:bg-slate-300 dark:text-gray-400 dark:hover:bg-gray-700" aria-label="Clear aspect ratio"><XCircleIcon className="w-6 h-6" /></button>}
                      </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-600 dark:text-gray-300 mb-4">Branded Templates</h4>
                    <div className="flex flex-col gap-2">
                        <Button onClick={() => setSelectedTemplate(t => t === 'new-dish' ? null : 'new-dish')} variant={selectedTemplate === 'new-dish' ? 'primary' : 'secondary'}><MegaphoneIcon className="w-5 h-5 mr-2" />New Dish Alert</Button>
                        <Button onClick={() => setSelectedTemplate(t => t === 'special-offer' ? null : 'special-offer')} variant={selectedTemplate === 'special-offer' ? 'primary' : 'secondary'}><StarIcon className="w-5 h-5 mr-2" />Special Offer</Button>
                    </div>
                  </div>
                </div>
            </div>
        )}
        
        {/* Share Tab */}
        {activeTab === 'share' && (
             <div className="p-2 sm:p-4 animate-fade-in">
                <h3 className="text-xl font-bold text-center mb-6 text-slate-800 dark:text-gray-200">Share Your Masterpiece</h3>
                <div className="flex flex-wrap justify-center items-center gap-4">
                  {[
                    { platform: 'x', icon: XIcon, label: 'Share on X' },
                    { platform: 'facebook', icon: FacebookIcon, label: 'Share on Facebook' },
                    { platform: 'pinterest', icon: PinterestIcon, label: 'Share on Pinterest' }
                  ].map(({ platform, icon: Icon, label }) => (
                    <button key={platform} onClick={() => handleShare(platform as 'x' | 'facebook' | 'pinterest')} aria-label={label} className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"><Icon className="w-6 h-6" /></button>
                  ))}
                  <button onClick={() => setShowInstagramModal(true)} aria-label="Share on Instagram" className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors">
                    <InstagramIcon className="w-7 h-7" />
                  </button>
                  <button onClick={handleCopyLink} aria-label="Copy link" className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors"><LinkIcon className="w-6 h-6" /></button>
                </div>
                {linkCopied && <p className="text-center text-sm text-orange-600 dark:text-orange-400 mt-4 animate-fade-in">Link copied to clipboard!</p>}
             </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Button onClick={onReset} variant="secondary">
          Enhance Another Photo
        </Button>
        <Button onClick={handleDownload}>
          <DownloadIcon className="w-5 h-5 mr-2" />
          Download Enhanced Image
        </Button>
      </div>
    </div>
  );
};

export default ImageComparator;