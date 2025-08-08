// Performance monitoring utilities
export const measurePageLoad = () => {
  if (typeof window === 'undefined') return;

  window.addEventListener('load', () => {
    // Wait for everything to be loaded
    setTimeout(() => {
      const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigationTiming) {
        const loadTime = navigationTiming.loadEventEnd - navigationTiming.loadEventStart;
        const domContentLoaded = navigationTiming.domContentLoadedEventEnd - navigationTiming.domContentLoadedEventStart;
        const firstContentfulPaint = performance.getEntriesByName('first-contentful-paint')[0];
        
        // Log performance metrics (can be sent to analytics)
        console.log('Performance Metrics:', {
          loadTime: `${loadTime}ms`,
          domContentLoaded: `${domContentLoaded}ms`,
          firstContentfulPaint: firstContentfulPaint ? `${firstContentfulPaint.startTime}ms` : 'N/A'
        });

        // Send to Google Analytics if available
        if (typeof window.gtag !== 'undefined') {
          window.gtag('event', 'page_load_time', {
            event_category: 'Performance',
            value: Math.round(loadTime)
          });
        }
      }
    }, 100);
  });
};

// Web Vitals tracking
export const reportWebVitals = () => {
  if (typeof window === 'undefined') return;

  // Core Web Vitals observer
  const observer = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
      if (entry.entryType === 'largest-contentful-paint') {
        console.log('LCP:', entry.startTime);
        if (typeof window.gtag !== 'undefined') {
          window.gtag('event', 'lcp', {
            event_category: 'Web Vitals',
            value: Math.round(entry.startTime)
          });
        }
      }
    });
  });

  try {
    observer.observe({ entryTypes: ['largest-contentful-paint'] });
  } catch (e) {
    // Fallback for browsers that don't support PerformanceObserver
    console.log('Performance Observer not supported');
  }
};