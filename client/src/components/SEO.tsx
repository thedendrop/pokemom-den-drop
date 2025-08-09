import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  type?: string;
}

export default function SEO({ 
  title, 
  description, 
  keywords, 
  image, 
  type = 'website' 
}: SEOProps) {
  const [location] = useLocation();
  
  const defaultTitle = "The Pokémom Den - Premium Pokémon Mystery Boxes & Accessories for Kids";
  const defaultDescription = "Discover magical Pokémon-themed mystery boxes, collectibles, and accessories at The Pokémom Den. Curated with love for young trainers. Free shipping on orders over $50!";
  const defaultKeywords = "pokemom mystery boxes, pokemom accessories, kids toys, pokemom collectibles, mystery boxes for kids, pokemom gifts, pokemom den";
  
  const fullTitle = title ? `${title} - The Pokémom Den` : defaultTitle;
  const currentUrl = `${window.location.origin}${location}`;
  
  useEffect(() => {
    // Update document title
    document.title = fullTitle;
    
    // Update meta tags
    updateMetaTag('description', description || defaultDescription);
    updateMetaTag('keywords', keywords || defaultKeywords);
    
    // Update Open Graph tags
    updateMetaTag('og:title', fullTitle, 'property');
    updateMetaTag('og:description', description || defaultDescription, 'property');
    updateMetaTag('og:type', type, 'property');
    updateMetaTag('og:url', currentUrl, 'property');
    if (image) {
      updateMetaTag('og:image', image, 'property');
    }
    
    // Update Twitter tags
    updateMetaTag('twitter:title', fullTitle, 'property');
    updateMetaTag('twitter:description', description || defaultDescription, 'property');
    if (image) {
      updateMetaTag('twitter:image', image, 'property');
    }
    
    // Update canonical URL
    updateCanonicalUrl(currentUrl);
    
  }, [fullTitle, description, keywords, image, type, currentUrl]);
  
  return null;
}

function updateMetaTag(name: string, content: string, attribute: string = 'name') {
  let element = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement;
  
  if (element) {
    element.content = content;
  } else {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    element.content = content;
    document.head.appendChild(element);
  }
}

function updateCanonicalUrl(url: string) {
  let element = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (element) {
    element.href = url;
  } else {
    element = document.createElement('link');
    element.rel = 'canonical';
    element.href = url;
    document.head.appendChild(element);
  }
}