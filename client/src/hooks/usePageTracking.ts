import { useEffect } from 'react';
import { useLocation } from 'wouter';

// Google Analytics page tracking hook
export const usePageTracking = () => {
  const [location] = useLocation();

  useEffect(() => {
    // Only track in production
    if (process.env.NODE_ENV === 'production' && typeof window !== 'undefined') {
      // Google Analytics 4 page view tracking
      if (typeof window.gtag !== 'undefined') {
        window.gtag('config', 'GA_TRACKING_ID', {
          page_path: location,
        });
      }
      
      // Optional: Facebook Pixel tracking
      if (typeof window.fbq !== 'undefined') {
        window.fbq('track', 'PageView');
      }
    }
  }, [location]);
};

// Declare global gtag and fbq functions for TypeScript
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}