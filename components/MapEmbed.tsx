import React, { lazy, Suspense } from 'react';
import { Offer } from '../types';

// Lazy load pour optimiser les performances
const InteractiveMap = lazy(() => import('./InteractiveMap'));

interface MapEmbedProps {
  isVisible: boolean;
  onToggle: () => void;
  offers: Offer[];
  userPosition: { latitude: number; longitude: number } | null;
}

const MapEmbed: React.FC<MapEmbedProps> = ({ isVisible, onToggle, offers, userPosition }) => {
  return (
    <div className="mb-8 bg-slate-100/80 p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:bg-slate-800/60 dark:border-slate-700/80">
      <button
        onClick={onToggle}
        className="w-full flex justify-between items-center text-left font-bold text-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 rounded-md p-2 -m-2"
        aria-expanded={isVisible}
        aria-controls="map-container"
      >
        <span>🗺️ Carte interactive des partenaires</span>
        <svg
          className={`h-6 w-6 transform transition-transform duration-300 ${isVisible ? 'rotate-180' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isVisible && (
        <div id="map-container" className="mt-4">
          <Suspense fallback={
            <div className="bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center" style={{ height: '500px' }}>
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto mb-4"></div>
                <p className="text-slate-600 dark:text-slate-400">Chargement de la carte...</p>
              </div>
            </div>
          }>
            <InteractiveMap 
              offers={offers}
              userPosition={userPosition}
              height="500px"
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default MapEmbed;