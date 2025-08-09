import React, { useState, useEffect } from 'react';
import { X, Heart, Star } from 'lucide-react';
import pikachuSprite from '@assets/generated_images/Cute_floating_Pikachu_sprite_3a932209.png';
import eeveeSprite from '@assets/generated_images/Cute_floating_Eevee_sprite_c5b9c92c.png';
import jigglypuffSprite from '@assets/generated_images/Cute_floating_Jigglypuff_sprite_8b2381ae.png';

interface PokemonPopupProps {
  show?: boolean;
  onClose?: () => void;
  message?: string;
  character?: 'pikachu' | 'eevee' | 'jigglypuff';
  duration?: number;
}

const pokemonData = {
  pikachu: {
    sprite: pikachuSprite,
    name: 'Pikachu',
    color: 'from-yellow-400 to-orange-400',
    message: 'Pika pika! Thanks for visiting The Pokémom Den! ⚡'
  },
  eevee: {
    sprite: eeveeSprite,
    name: 'Eevee',
    color: 'from-amber-400 to-yellow-400',
    message: 'Eevee! Hope you find something amazing today! 🌟'
  },
  jigglypuff: {
    sprite: jigglypuffSprite,
    name: 'Jigglypuff',
    color: 'from-pink-400 to-purple-400',
    message: 'Jiggly! Sweet dreams and happy shopping! 💕'
  }
};

export default function PokemonPopup({
  show = false,
  onClose,
  message,
  character = 'pikachu',
  duration = 5000
}: PokemonPopupProps) {
  const [isVisible, setIsVisible] = useState(show);
  const [isClosing, setIsClosing] = useState(false);

  const pokemon = pokemonData[character];
  const displayMessage = message || pokemon.message;

  useEffect(() => {
    setIsVisible(show);
    setIsClosing(false);
  }, [show]);

  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 pointer-events-none">
      <div 
        className={`
          bg-white rounded-3xl shadow-2xl border-2 border-gray-100 p-6 max-w-sm w-full
          transform transition-all duration-500 ease-out pointer-events-auto
          ${isClosing 
            ? 'translate-y-full opacity-0 scale-95' 
            : 'translate-y-0 opacity-100 scale-100'
          }
        `}
        style={{
          animation: isVisible && !isClosing ? 'bounce-in 0.6s ease-out' : 'none'
        }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close popup"
        >
          <X size={20} />
        </button>

        {/* Pokemon character */}
        <div className="flex items-start space-x-4">
          <div 
            className={`
              w-16 h-16 rounded-2xl bg-gradient-to-br ${pokemon.color} 
              flex items-center justify-center flex-shrink-0 shadow-lg
              animate-pulse
            `}
            style={{
              animation: 'float 2s ease-in-out infinite'
            }}
          >
            <img 
              src={pokemon.sprite} 
              alt={pokemon.name}
              className="w-12 h-12 object-contain"
              draggable={false}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-bold text-lg text-gray-900">{pokemon.name}</h3>
              <div className="flex space-x-1">
                <Heart size={14} className="text-pink-400 animate-pulse" />
                <Star size={14} className="text-yellow-400 animate-pulse" />
              </div>
            </div>
            
            <p className="text-gray-600 text-sm leading-relaxed">
              {displayMessage}
            </p>
          </div>
        </div>

        {/* Fun sparkle effects */}
        <div className="absolute -top-2 -right-2">
          <div 
            className="w-4 h-4 bg-yellow-300 rounded-full opacity-70"
            style={{
              animation: 'sparkle 2s ease-in-out infinite'
            }}
          />
        </div>
        <div className="absolute -bottom-1 -left-1">
          <div 
            className="w-3 h-3 bg-pink-300 rounded-full opacity-60"
            style={{
              animation: 'sparkle 2.5s ease-in-out infinite',
              animationDelay: '1s'
            }}
          />
        </div>
      </div>
    </div>
  );
}

// Hook for triggering random pokemon popups
export function useRandomPokemonPopup() {
  const [popup, setPopup] = useState<{
    show: boolean;
    character: 'pikachu' | 'eevee' | 'jigglypuff';
    message?: string;
  }>({
    show: false,
    character: 'pikachu'
  });

  const showRandomPopup = (customMessage?: string) => {
    const characters: Array<'pikachu' | 'eevee' | 'jigglypuff'> = ['pikachu', 'eevee', 'jigglypuff'];
    const randomCharacter = characters[Math.floor(Math.random() * characters.length)];
    
    setPopup({
      show: true,
      character: randomCharacter,
      message: customMessage
    });
  };

  const hidePopup = () => {
    setPopup(prev => ({ ...prev, show: false }));
  };

  return {
    popup,
    showRandomPopup,
    hidePopup
  };
}