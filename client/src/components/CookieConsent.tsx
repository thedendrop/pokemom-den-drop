import { useState, useEffect } from 'react';
import { X, Cookie } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CookieConsent() {
  const [showConsent, setShowConsent] = useState(false);

  useEffect(() => {
    const hasConsented = localStorage.getItem('cookieConsent');
    if (!hasConsented) {
      // Show after a short delay to avoid blocking initial page load
      const timer = setTimeout(() => setShowConsent(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setShowConsent(false);
    
    // Initialize analytics after consent
    if (typeof window.gtag !== 'undefined') {
      window.gtag('consent', 'update', {
        'analytics_storage': 'granted'
      });
    }
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setShowConsent(false);
  };

  if (!showConsent) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 p-3 sm:p-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start space-x-3">
          <Cookie className="h-5 w-5 sm:h-6 sm:w-6 text-pokemom-purple flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-gray-600">
            <p>
              We use cookies to enhance your experience, analyze site traffic, and personalize content. 
              By continuing to browse our site, you agree to our use of cookies.{' '}
              <a 
                href="/privacy-policy" 
                className="text-pokemom-purple hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Learn more
              </a>
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 flex-shrink-0 w-full sm:w-auto justify-center sm:justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDecline}
            className="mobile-touch-target text-gray-600 border-gray-300 hover:bg-gray-50 text-xs sm:text-sm px-3 sm:px-4"
          >
            Decline
          </Button>
          <Button
            size="sm"
            onClick={handleAccept}
            className="mobile-touch-target bg-pokemom-purple hover:bg-pokemom-purple/90 text-white text-xs sm:text-sm px-3 sm:px-4"
          >
            Accept All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowConsent(false)}
            className="mobile-touch-target p-1.5 sm:p-1"
          >
            <X className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}