import React, { useState, useCallback, useRef, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ImageComparator from './components/ImageComparator';
import Spinner from './components/Spinner';
import Button from './components/Button';
import PricingModal from './components/PricingModal';
import AuthModal from './components/AuthModal';
import BrandingKit from './components/BrandingKit';
import Logo from './components/Logo';
import EditorSidebar from './components/EditorSidebar';
import { SparklesIcon, SunIcon, MoonIcon, CheckCircleIcon, CameraIcon, FilmIcon, DropletIcon, SunsetIcon, CoinIcon, UploadIcon, WandIcon, PaletteIcon, MegaphoneIcon, QuoteIcon, CheckBadgeIcon, TrendingUpIcon, UploadCloudIcon, ShareIcon, EyeIcon, CursorArrowRaysIcon, TagIcon, BoltIcon, DocumentMagnifyingGlassIcon, CropIcon, CheckIcon, XMarkIcon } from './components/Icons';
import { enhanceImageWithGemini, findBestViewWithGemini } from './services/geminiService';
import { getCurrentUser, logout } from './services/authService';
import type { ImageResult, EnhancementStyle, StyleOption, BrandingOptions, User } from './types';
import { fileToDataUrl } from './utils/fileUtils';

const styles: StyleOption[] = [
    { id: 'Vibrant & Bold', name: 'Vibrant & Bold', description: 'Bright, lively colors and crisp details.', icon: SparklesIcon, bgClass: 'bg-orange-500/10' },
    { id: 'Soft & Natural', name: 'Soft & Natural', description: 'Gentle lighting and true-to-life colors.', icon: SunIcon, bgClass: 'bg-orange-500/10' },
    { id: 'Dramatic Lighting', name: 'Dramatic Lighting', description: 'High contrast and deep shadows.', icon: MoonIcon, bgClass: 'bg-orange-500/10' },
    { id: 'Cinematic', name: 'Cinematic', description: 'Rich, deep tones and a wide-screen feel.', icon: FilmIcon, bgClass: 'bg-orange-500/10' },
    { id: 'Crisp & Clean', name: 'Crisp & Clean', description: 'Bright whites and sharp focus on a clean background.', icon: DropletIcon, bgClass: 'bg-orange-500/10' },
    { id: 'Golden Hour', name: 'Golden Hour', description: 'Bathes your dish in warm, late-afternoon light.', icon: SunsetIcon, bgClass: 'bg-orange-500/10' }
];

type AppState = 'landing' | 'editor';
type Theme = 'light' | 'dark';

// Custom hook for intersection observer
const useIntersectionObserver = (options: IntersectionObserverInit, appState: AppState) => {
  useEffect(() => {
    if (appState !== 'landing') {
      return;
    }

    const observerCallback = (observedEntries: IntersectionObserverEntry[]) => {
      observedEntries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    };
    
    const observer = new IntersectionObserver(observerCallback, options);
    const elements = document.querySelectorAll('.scroll-animate');
    elements.forEach(el => observer.observe(el));
    
    return () => observer.disconnect();
  }, [JSON.stringify(options), appState]);
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('landing');
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [enhancedImageResult, setEnhancedImageResult] = useState<ImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<EnhancementStyle | null>('Vibrant & Bold');
  const [customStyle, setCustomStyle] = useState<string>('');
  const [creativityLevel, setCreativityLevel] = useState<number>(50);
  const [bestViewSuggestion, setBestViewSuggestion] = useState<string | null>(null);
  const [isAnalyzingView, setIsAnalyzingView] = useState<boolean>(false);
  const [credits, setCredits] = useState<number>(3);
  const [showPricingModal, setShowPricingModal] = useState<boolean>(false);
  const [brandingOptions, setBrandingOptions] = useState<BrandingOptions>({
    logo: null,
    primaryColor: '#F97316', // Default to orange
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [enhanceResolution, setEnhanceResolution] = useState<boolean>(false);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = window.localStorage.getItem('theme');
      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  useIntersectionObserver({ threshold: 0.1 }, appState);

  useEffect(() => {
    // Check for a logged-in user when the app loads
    const user = getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    // Reset to landing page on logout if they are in the editor
    if (appState === 'editor') {
      handleReset();
    }
  };

  const handleStartEnhancing = () => {
    if (currentUser) {
      setAppState('editor');
    } else {
      setPendingAction(() => () => setAppState('editor'));
      setShowAuthModal(true);
    }
  };


  const handleImageUpload = useCallback(async (file: File) => {
    setOriginalFile(file);
    setEnhancedImageResult(null);
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      setOriginalImagePreview(dataUrl);
    } catch (e) {
      setError('Could not read the image file. Please try another one.');
      console.error(e);
    }
  }, []);

  const handleFindBestView = useCallback(async () => {
    if (!originalFile) return;

    setIsAnalyzingView(true);
    setError(null);

    try {
      const suggestion = await findBestViewWithGemini(originalFile);
      setBestViewSuggestion(suggestion);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while analyzing the image.';
      setError(errorMessage);
      console.error(e);
    } finally {
      setIsAnalyzingView(false);
    }
  }, [originalFile]);

  const handleEnhanceClick = useCallback(async () => {
    if (!originalFile) return;

    if (!selectedStyle && !customStyle.trim()) {
      setError("Please select a style or describe a custom one.");
      return;
    }
    
    const cost = 1 + (enhanceResolution ? 1 : 0);
    if (credits < cost) {
        setError(`You need ${cost} credits for this enhancement! Get more to continue.`);
        setShowPricingModal(true);
        return;
    }

    setIsLoading(true);
    setError(null);
    setEnhancedImageResult(null);
    setCredits(prev => prev - cost); // Decrement credit

    try {
      // Provide a default style for the function signature, but it will be ignored if customStyle is present.
      const styleToUse = selectedStyle || 'Vibrant & Bold';
      const result = await enhanceImageWithGemini(originalFile, styleToUse, creativityLevel, bestViewSuggestion, enhanceResolution, customStyle);
      setEnhancedImageResult(result);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while enhancing the image.';
      setError(errorMessage);
      setCredits(prev => prev + cost); // Refund credit on failure
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [originalFile, selectedStyle, customStyle, creativityLevel, bestViewSuggestion, credits, enhanceResolution]);

  const handleAutoEnhanceClick = useCallback(async () => {
    if (!originalFile) return;

    const cost = 1 + (enhanceResolution ? 1 : 0);
    if (credits < cost) {
        setError(`You need ${cost} credits for this enhancement! Get more to continue.`);
        setShowPricingModal(true);
        return;
    }

    // Set state for UI feedback, then call the enhancement service with predefined values
    setSelectedStyle('Vibrant & Bold');
    setCustomStyle('');
    setCreativityLevel(75);

    setIsLoading(true);
    setError(null);
    setEnhancedImageResult(null);
    setCredits(prev => prev - cost); // Decrement credit

    try {
      const result = await enhanceImageWithGemini(originalFile, 'Vibrant & Bold', 75, bestViewSuggestion, enhanceResolution, '');
      setEnhancedImageResult(result);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while enhancing the image.';
      setError(errorMessage);
      setCredits(prev => prev + cost); // Refund credit on failure
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [originalFile, bestViewSuggestion, credits, enhanceResolution]);

  const handleReset = useCallback(() => {
    setOriginalFile(null);
    setOriginalImagePreview(null);
    setEnhancedImageResult(null);
    setError(null);
    setIsLoading(false);
    setSelectedStyle('Vibrant & Bold');
    setCustomStyle('');
    setCreativityLevel(50);
    setBestViewSuggestion(null);
    setIsAnalyzingView(false);
    setEnhanceResolution(false);
    setAppState('landing');
  }, []);

  const handlePurchaseCredits = useCallback((amount: number) => {
    setCredits(prev => prev + amount);
    setError(null); // Clear any "out of credits" errors
    setShowPricingModal(false);
  }, []);

  const renderEditorContent = () => {
    if (!originalImagePreview) {
      return (
        <div className="flex-grow flex items-center justify-center">
            <ImageUploader onImageUpload={(file) => {
                if (currentUser) {
                    handleImageUpload(file);
                } else {
                    setPendingAction(() => () => {
                        handleImageUpload(file);
                    });
                    setShowAuthModal(true);
                }
            }} />
        </div>
      );
    }

    if (enhancedImageResult) {
      return (
        <ImageComparator
          original={originalImagePreview}
          enhanced={enhancedImageResult.imageUrl}
          text={enhancedImageResult.text}
          onReset={handleReset}
          fileName={originalFile?.name}
          credits={credits}
          setCredits={setCredits}
          onGetMoreCredits={() => setShowPricingModal(true)}
          brandingOptions={brandingOptions}
        />
      );
    }
    
    const cost = 1 + (enhanceResolution ? 1 : 0);
    const activeStyleName = customStyle.trim() ? 'Custom Style' : selectedStyle;

    return (
      <div className="w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <div className="md:col-span-1 lg:col-span-1">
          <EditorSidebar
            brandingOptions={brandingOptions}
            setBrandingOptions={setBrandingOptions}
            bestViewSuggestion={bestViewSuggestion}
            handleFindBestView={handleFindBestView}
            isAnalyzingView={isAnalyzingView}
            styles={styles}
            selectedStyle={selectedStyle}
            setSelectedStyle={setSelectedStyle}
            customStyle={customStyle}
            setCustomStyle={setCustomStyle}
            creativityLevel={creativityLevel}
            setCreativityLevel={setCreativityLevel}
            enhanceResolution={enhanceResolution}
            setEnhanceResolution={setEnhanceResolution}
            isLoading={isLoading}
            originalFile={originalFile}
          />
        </div>
        <div className="md:col-span-2 lg:col-span-3 flex flex-col items-center justify-start gap-6 min-h-[60vh]">
          {isLoading ? (
             <div className="flex-grow flex flex-col items-center justify-center text-center">
                <Spinner />
                <p className="mt-4 text-lg text-slate-600 dark:text-gray-300 animate-pulse">AI is working its magic...</p>
                <p className="mt-2 text-sm text-slate-500 dark:text-gray-500">
                  Applying '{activeStyleName}' style with {creativityLevel}% creativity{enhanceResolution && ' + High-Res'}. ({cost} credit{cost > 1 ? 's' : ''} used)
                </p>
              </div>
          ) : error ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center bg-orange-100/50 dark:bg-orange-900/50 border border-orange-500/30 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-orange-700 dark:text-orange-300">{error.includes('credits') ? "Out of Credits" : "An Error Occurred"}</h3>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{error}</p>
                <div className="mt-6 flex justify-center gap-4">
                  {error.includes('credits') ? (
                    <Button onClick={() => { setShowPricingModal(true); setError(null); }}>
                      <CoinIcon className="w-5 h-5 mr-2" />
                      Get More Credits
                    </Button>
                  ) : (
                    <Button onClick={handleEnhanceClick}>Try Again</Button>
                  )}
                </div>
              </div>
          ) : (
            <>
              <div className="w-full max-w-lg rounded-lg overflow-hidden shadow-2xl shadow-orange-900/10 dark:shadow-orange-500/10 border border-slate-300 dark:border-gray-700">
                  <img src={originalImagePreview} alt="Original food" className="w-full h-auto object-cover" />
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-center">
                  <Button onClick={() => { setOriginalFile(null); setOriginalImagePreview(null); }} variant="secondary">
                      Choose Different Photo
                  </Button>
                  <Button onClick={handleEnhanceClick} disabled={isLoading || (!selectedStyle && !customStyle.trim())} variant="secondary">
                      Apply Selected Style ({cost} Credit{cost > 1 ? 's' : ''})
                  </Button>
                  <Button onClick={handleAutoEnhanceClick} disabled={isLoading}>
                      <SparklesIcon className="w-5 h-5 mr-2"/>
                      Auto-Enhance ({cost} Credit{cost > 1 ? 's' : ''})
                  </Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderLandingPage = () => {
    const features = [
      { 
        title: "Auto-Magical Enhancement", 
        description: "One click is all it takes for our AI to balance colors, sharpen focus, and perfect the lighting in your photos, turning a good shot into a great one.",
        icon: BoltIcon,
        imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1280&q=80" 
      },
      { 
        title: "Smart Composition & Cropping", 
        description: "Let our AI analyze your image and suggest the best crop and framing. It ensures your dish is the undeniable star of every shot.",
        icon: CropIcon,
        imageUrl: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=1280&q=80"
      },
      { 
        title: "AI Content Generation", 
        description: "Instantly get compelling menu descriptions and social media captions for your new photos. No more writer's block!",
        icon: DocumentMagnifyingGlassIcon,
        imageUrl: "https://images.unsplash.com/photo-1481833761820-0509d3217039?w=1280&q=80"
      },
      { 
        title: "Perfectly On-Brand", 
        description: "Apply your logo and brand colors for a cohesive look across all your marketing materials, directly in the editor.",
        icon: TagIcon,
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1280&q=80"
      },
    ];
    
    return (
       <main className="flex flex-col items-center justify-center w-full overflow-x-hidden">
          
          {/* Hero Section */}
          <section id="hero" className="relative w-full h-screen flex items-center justify-center text-center text-white">
             <div className="hero-video-container">
                <video 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className="hero-video"
                  poster="https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=1280&q=70"
                >
                  <source src="https://videos.pexels.com/video-files/4214917/4214917-hd.mp4" type="video/mp4" />
                </video>
             </div>
             <div className="absolute inset-0 bg-black/60"></div>

             <div className="relative z-10 max-w-4xl mx-auto px-4">
                <h1 className="animate-hero-title text-5xl md:text-7xl font-extrabold text-white mb-6 [text-wrap:balance]">
                    Great Food Deserves Great Photos
                </h1>
                <p className="animate-fade-in max-w-2xl mx-auto text-lg md:text-xl text-slate-200 mb-10 [text-wrap:balance]" style={{animationDelay: '0.2s'}}>
                    Stop letting mediocre photos undersell your amazing dishes. Food Lens AI uses Google's Gemini to transform your images into professional, mouth-watering masterpieces that drive sales.
                </p>
                <div className="animate-fade-in flex flex-col sm:flex-row items-center justify-center gap-4" style={{animationDelay: '0.4s'}}>
                    <Button onClick={handleStartEnhancing} className="!text-lg !py-4 !px-8">
                        <UploadCloudIcon className="w-6 h-6 mr-2" />
                        Enhance Your First Photo
                    </Button>
                </div>
                <p className="animate-fade-in mt-8 text-sm text-slate-300" style={{animationDelay: '0.6s'}}>
                    ✨ 3 free credits to get you started!
                </p>
             </div>
          </section>

          {/* Why it Matters Section */}
          <section id="why-it-matters" className="w-full max-w-6xl py-24 md:py-32 px-4">
              <div className="text-center scroll-animate mb-20">
                  <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">Your Photos Are Your Salespeople</h2>
                  <p className="text-lg text-slate-500 dark:text-slate-400 max-w-3xl mx-auto">In the food business, customers eat with their eyes first. The quality of your photos directly impacts your bottom line.</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 scroll-animate">
                  {/* Before */}
                  <div className="bg-white/50 dark:bg-slate-900/50 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-orange-900/5 dark:shadow-black/20">
                      <img src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=50&fit=crop" alt="Mediocre food photo" className="rounded-lg mb-6 w-full aspect-video object-cover border-2 border-red-500/20" />
                      <h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">Mediocre Photos Lose Customers</h3>
                      <ul className="space-y-3 text-slate-600 dark:text-slate-300">
                          <li className="flex items-start gap-3"><XMarkIcon className="w-6 h-5 text-red-500 mt-1 flex-shrink-0" /><span>Looks unappetizing and unprofessional.</span></li>
                          <li className="flex items-start gap-3"><XMarkIcon className="w-6 h-5 text-red-500 mt-1 flex-shrink-0" /><span>Reduces trust in your brand's quality.</span></li>
                          <li className="flex items-start gap-3"><XMarkIcon className="w-6 h-5 text-red-500 mt-1 flex-shrink-0" /><span>Gets ignored on social media and delivery apps.</span></li>
                      </ul>
                  </div>
                  {/* After */}
                  <div className="bg-white/50 dark:bg-slate-900/50 p-8 rounded-2xl border-2 border-orange-500 shadow-2xl shadow-orange-500/20 dark:shadow-orange-500/20">
                      <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1280&q=80" alt="Enhanced food photo" className="rounded-lg mb-6 w-full aspect-video object-cover" />
                      <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Stunning Photos Drive Sales</h3>
                      <ul className="space-y-3 text-slate-600 dark:text-slate-300">
                          <li className="flex items-start gap-3"><CheckIcon className="w-6 h-5 text-green-500 mt-1 flex-shrink-0" /><span>Creates a mouth-watering first impression.</span></li>
                          <li className="flex items-start gap-3"><CheckIcon className="w-6 h-5 text-green-500 mt-1 flex-shrink-0" /><span>Builds brand credibility and justifies premium pricing.</span></li>
                          <li className="flex items-start gap-3"><CheckIcon className="w-6 h-5 text-green-500 mt-1 flex-shrink-0" /><span>Boosts engagement, orders, and reservations.</span></li>
                      </ul>
                  </div>
              </div>
          </section>

          {/* Features Section */}
          <section id="features" className="w-full max-w-6xl py-24 md:py-32 px-4 space-y-24">
              {features.map((feature, index) => {
                  const Icon = feature.icon;
                  const isReversed = index % 2 !== 0;
                  return (
                      <div key={feature.title} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center scroll-animate">
                          <div className={`relative ${isReversed ? 'lg:order-2' : ''}`}>
                              <div className={`absolute -inset-4 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl opacity-20 dark:opacity-30 blur-2xl ${isReversed ? '-rotate-3' : 'rotate-3'}`}></div>
                              <img src={feature.imageUrl} alt={feature.title} className="relative rounded-2xl shadow-2xl w-full aspect-video object-cover" />
                          </div>
                          <div className={`text-left ${isReversed ? 'lg:order-1' : ''}`}>
                              <div className="inline-block p-4 bg-orange-100 dark:bg-orange-900/50 rounded-lg mb-5">
                                  <Icon className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                              </div>
                              <h3 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">{feature.title}</h3>
                              <p className="text-lg text-slate-500 dark:text-slate-400">{feature.description}</p>
                          </div>
                      </div>
                  );
              })}
          </section>
          
          <section id="cta" className="w-full py-24 md:py-32 scroll-animate">
            <div className="relative isolate py-20 px-8 rounded-2xl overflow-hidden max-w-5xl mx-auto bg-slate-900 dark:bg-slate-800">
                <svg viewBox="0 0 1024 1024" className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-y-1/2 [mask-image:radial-gradient(closest-side,white,transparent)] sm:left-full sm:-ml-80 lg:left-1/2 lg:ml-0 lg:-translate-x-1/2 lg:translate-y-0" aria-hidden="true">
                    <circle cx="512" cy="512" r="512" fill="url(#gradient-circle-cta)" fillOpacity="0.7" />
                    <defs>
                        <radialGradient id="gradient-circle-cta">
                        <stop stopColor="#F97316" />
                        <stop offset="1" stopColor="#7c2d12" />
                        </radialGradient>
                    </defs>
                </svg>
                <div className="relative max-w-3xl mx-auto text-center">
                    <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6 [text-wrap:balance]">
                        Ready to Bring Your Menu to Life?
                    </h2>
                    <p className="text-lg text-orange-200 mb-10 max-w-2xl mx-auto">
                        Stop letting mediocre photos undersell your amazing food. Try Food Lens AI today and see the difference professional images can make.
                    </p>
                    <Button onClick={handleStartEnhancing} className="!text-lg !py-4 !px-8">
                        Start Enhancing for Free
                    </Button>
                </div>
            </div>
        </section>

        <footer className="w-full max-w-6xl py-12 text-center border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-col items-center gap-4">
                 <Logo className="w-16 h-16" />
                 <p className="text-slate-500 dark:text-slate-400">&copy; {new Date().getFullYear()} Food Lens AI. All Rights Reserved.</p>
                 <nav className="flex items-center gap-6 text-md font-medium">
                     <a href="#why-it-matters" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Why It Matters</a>
                     <a href="#features" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Features</a>
                     <a href="#cta" className="text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">Get Started</a>
                 </nav>
            </div>
        </footer>
      </main>
    );
  };

  return (
    <div className="flex flex-col items-center min-h-screen">
      <Header 
        credits={credits} 
        onGetMore={() => setShowPricingModal(true)} 
        showCredits={appState === 'editor' && !!originalImagePreview} 
        currentUser={currentUser}
        onAuthClick={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
        isLanding={appState === 'landing'}
      />
      <main className={`w-full flex-grow flex flex-col items-center ${appState === 'editor' ? 'max-w-7xl justify-start p-4 sm:p-6 md:p-8 mt-8' : ''}`}>
        {appState === 'editor' ? renderEditorContent() : renderLandingPage()}
      </main>
      <PricingModal 
        isOpen={showPricingModal} 
        onClose={() => setShowPricingModal(false)} 
        onPurchase={handlePurchaseCredits} 
      />
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
};

export default App;
