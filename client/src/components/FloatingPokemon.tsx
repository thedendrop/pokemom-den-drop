import React, { useState, useEffect } from 'react';
import pikachuSprite from '@assets/generated_images/Cute_floating_Pikachu_sprite_3a932209.png';
import eeveeSprite from '@assets/generated_images/Cute_floating_Eevee_sprite_c5b9c92c.png';
import jigglypuffSprite from '@assets/generated_images/Cute_floating_Jigglypuff_sprite_8b2381ae.png';

interface FloatingPokemonProps {
  character?: 'pikachu' | 'eevee' | 'jigglypuff';
  size?: 'small' | 'medium' | 'large';
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  delay?: number;
}

const pokemonSprites = {
  pikachu: pikachuSprite,
  eevee: eeveeSprite,
  jigglypuff: jigglypuffSprite
};

const sizeClasses = {
  small: 'w-12 h-12',
  medium: 'w-16 h-16', 
  large: 'w-20 h-20'
};

const positionClasses = {
  'top-left': 'top-4 left-4',
  'top-right': 'top-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'center': 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
};

export default function FloatingPokemon({
  character = 'pikachu',
  size = 'medium',
  position = 'bottom-right',
  delay = 0
}: FloatingPokemonProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  const handleClick = () => {
    // Add a fun bounce animation on click
    const element = document.getElementById(`pokemon-${character}-${position}`);
    if (element) {
      element.classList.add('animate-bounce');
      setTimeout(() => {
        element.classList.remove('animate-bounce');
      }, 1000);
    }
  };

  return (
    <div
      id={`pokemon-${character}-${position}`}
      className={`
        fixed z-40 ${positionClasses[position]} ${sizeClasses[size]}
        cursor-pointer transition-all duration-500 ease-in-out
        ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}
        ${isHovered ? 'scale-110' : 'scale-100'}
        hover:scale-110 hover:rotate-12 hover:drop-shadow-lg
        animate-pulse
      `}
      style={{
        animation: isVisible ? 'float 3s ease-in-out infinite' : 'none',
        animationDelay: `${delay}ms`
      }}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <img 
        src={pokemonSprites[character]} 
        alt={`Cute ${character} character`}
        className="w-full h-full object-contain drop-shadow-md"
        draggable={false}
      />
      
      {/* Floating sparkles effect */}
      <div className="absolute -top-2 -right-2 w-4 h-4">
        <div 
          className="absolute w-2 h-2 bg-yellow-300 rounded-full opacity-70"
          style={{
            animation: 'sparkle 2s ease-in-out infinite',
            animationDelay: '0s'
          }}
        />
      </div>
      <div className="absolute -bottom-1 -left-1 w-3 h-3">
        <div 
          className="absolute w-1.5 h-1.5 bg-pink-300 rounded-full opacity-60"
          style={{
            animation: 'sparkle 2.5s ease-in-out infinite',
            animationDelay: '1s'
          }}
        />
      </div>
    </div>
  );
}

// Random Pokemon component that shows different characters
export function RandomFloatingPokemon({ delay = 0 }: { delay?: number }) {
  const characters: Array<'pikachu' | 'eevee' | 'jigglypuff'> = ['pikachu', 'eevee', 'jigglypuff'];
  const positions: Array<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'> = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  const sizes: Array<'small' | 'medium'> = ['small', 'medium'];
  
  const randomCharacter = characters[Math.floor(Math.random() * characters.length)];
  const randomPosition = positions[Math.floor(Math.random() * positions.length)];
  const randomSize = sizes[Math.floor(Math.random() * sizes.length)];

  return (
    <FloatingPokemon 
      character={randomCharacter}
      position={randomPosition}
      size={randomSize}
      delay={delay}
    />
  );
}