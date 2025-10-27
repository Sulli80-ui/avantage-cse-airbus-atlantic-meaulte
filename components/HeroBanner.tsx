import React from 'react';

const HeroBanner: React.FC = () => {
  // Hero banner image URL - configurable via environment variable
  const heroImageUrl = import.meta.env.VITE_HERO_IMAGE_URL || 'https://images.unsplash.com/photo-1542296332-935532322472?q=80&w=2072&auto=format&fit=crop';

  return (
    <div 
      className="relative rounded-2xl overflow-hidden mb-8 shadow-lg border border-slate-200/80 dark:border-slate-700/80 animate-fade-in"
      style={{
        backgroundImage: `url(${heroImageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 30%', // Position the image to focus better on the wing/sky
        minHeight: '300px'
      }}
    >
      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20"></div>
      
      <div className="relative z-10 flex flex-col justify-center items-center h-full text-center text-white p-8" style={{minHeight: '300px'}}>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight drop-shadow-md">
          Vos Avantages Exclusifs
        </h2>
        <p className="mt-4 text-lg md:text-xl max-w-2xl drop-shadow-sm">
          Découvrez toutes les réductions et partenariats négociés pour vous par le CSE Airbus Atlantic Méaulte.
        </p>
      </div>
    </div>
  );
};

export default HeroBanner;
