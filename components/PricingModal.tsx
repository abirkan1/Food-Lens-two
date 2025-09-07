
import React, { useState, useEffect } from 'react';
import Button from './Button';
import Spinner from './Spinner';
import { XCircleIcon, CoinIcon, CheckCircleIcon, CreditCardIcon, StripeIcon, RazorpayIcon } from './Icons';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (credits: number) => void;
}

type ModalView = 'selection' | 'checkout' | 'processing' | 'success';
type PaymentProvider = 'stripe' | 'razorpay';

const packages = [
    { name: 'Starter Pack', credits: 50, price: 10.00, popular: false },
    // { name: 'Pro Pack', credits: 120, price: 20.00, popular: true },
];

const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, onPurchase }) => {
  const [view, setView] = useState<ModalView>('selection');
  const [selectedPackage, setSelectedPackage] = useState(packages[0]);
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>('stripe');

  // Reset view when modal is re-opened
  useEffect(() => {
    if (isOpen) {
      setView('selection');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePackageSelect = (pkg: typeof packages[0]) => {
    setSelectedPackage(pkg);
    setView('checkout');
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setView('processing');
    setTimeout(() => {
        setView('success');
        onPurchase(selectedPackage.credits);
        setTimeout(() => {
            onClose();
        }, 2000);
    }, 2500);
  };
  
  const renderSelection = () => (
    <>
      <CoinIcon className="w-16 h-16 mx-auto text-orange-600 dark:text-orange-400 mb-4" />
      <h3 id="pricing-modal-title" className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Get More Credits!</h3>
      <p className="text-slate-500 dark:text-gray-400 mb-8">
        Choose a credit pack to continue creating stunning food photos.
      </p>
      <div className="space-y-4">
        {packages.map(pkg => (
             <div 
                key={pkg.name} 
                className="bg-slate-100 dark:bg-gray-900/50 p-6 rounded-lg border border-orange-300 dark:border-orange-500/50 shadow-lg group hover:border-orange-500 dark:hover:border-orange-400 transition-all cursor-pointer" 
                onClick={() => handlePackageSelect(pkg)}
             >
                <div className="flex justify-between items-center">
                    <div>
                        <h4 className="text-xl font-bold text-left text-slate-800 dark:text-white">{pkg.name}</h4>
                        <p className="text-slate-500 dark:text-gray-400 text-left">{pkg.credits} Credits</p>
                    </div>
                    <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">${pkg.price.toFixed(2)}</p>
                </div>
                <Button onClick={() => handlePackageSelect(pkg)} className="w-full text-lg mt-6">
                    Purchase
                </Button>
            </div>
        ))}
      </div>
    </>
  );

  const renderCheckout = () => (
    <>
       <h3 id="pricing-modal-title" className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Secure Checkout</h3>
       <p className="text-slate-500 dark:text-gray-400 mb-6">
         You're purchasing the <span className="font-bold text-orange-500">{selectedPackage.name}</span> for <span className="font-bold text-orange-500">${selectedPackage.price.toFixed(2)}</span>.
       </p>

        {/* Payment Provider Tabs */}
        <div className="grid grid-cols-2 gap-4 mb-6">
            <button onClick={() => setSelectedProvider('stripe')} className={`payment-tab ${selectedProvider === 'stripe' ? 'active' : 'inactive'}`}>
                <StripeIcon className="h-6" />
            </button>
            <button onClick={() => setSelectedProvider('razorpay')} className={`payment-tab ${selectedProvider === 'razorpay' ? 'active' : 'inactive'}`}>
                <RazorpayIcon className="h-7"/>
            </button>
        </div>

       <form onSubmit={handlePayment} className="space-y-4 text-left">
            <div>
                <label htmlFor="card-number" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Card Number</label>
                <div className="relative">
                    <CreditCardIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500"/>
                    <input id="card-number" type="text" required placeholder="0000 0000 0000 0000" className="form-input pl-10" />
                </div>
            </div>
            <div>
                <label htmlFor="card-name" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Name on Card</label>
                <input id="card-name" type="text" required placeholder="John M. Doe" className="form-input" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="expiry-date" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">Expiry Date</label>
                    <input id="expiry-date" type="text" required placeholder="MM / YY" className="form-input"/>
                </div>
                <div>
                    <label htmlFor="cvc" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-1">CVC</label>
                    <input id="cvc" type="text" required placeholder="123" className="form-input" />
                </div>
            </div>
            <div className="pt-4">
                <Button type="submit" className="w-full text-lg">
                    Pay ${selectedPackage.price.toFixed(2)}
                </Button>
            </div>
       </form>
    </>
  );

  const renderProcessing = () => (
    <div className="flex flex-col items-center justify-center h-64">
        <Spinner />
        <p className="mt-4 text-lg text-slate-600 dark:text-gray-300 animate-pulse">Processing your payment...</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-gray-500">Please do not close this window.</p>
    </div>
  );

  const renderSuccess = () => (
    <div className="flex flex-col items-center justify-center h-64">
        <CheckCircleIcon className="w-20 h-20 text-green-500 mb-4" />
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Payment Successful!</h3>
        <p className="text-slate-500 dark:text-gray-400">
            <span className="font-bold text-orange-500">{selectedPackage.credits} credits</span> have been added to your account.
        </p>
    </div>
  );

  const renderContent = () => {
    switch(view) {
        case 'checkout': return renderCheckout();
        case 'processing': return renderProcessing();
        case 'success': return renderSuccess();
        case 'selection':
        default:
          return renderSelection();
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 animate-fade-in" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pricing-modal-title"
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-lg w-full text-center border border-slate-200 dark:border-gray-700 relative animate-modal-in" 
        onClick={(e) => e.stopPropagation()}
      >
        {view !== 'processing' && view !== 'success' && (
            <button 
              onClick={onClose} 
              className="absolute top-4 right-4 text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white transition-colors"
              aria-label="Close pricing modal"
            >
              <XCircleIcon className="w-8 h-8" />
            </button>
        )}
        
        {renderContent()}

      </div>
    </div>
  );
};

export default PricingModal;