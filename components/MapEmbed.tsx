import React from 'react';

interface MapEmbedProps {
  isVisible: boolean;
  onToggle: () => void;
}

const MapEmbed: React.FC<MapEmbedProps> = ({ isVisible, onToggle }) => {
  const mapUrl = "https://www.google.com/maps/d/embed?mid=1RkF3wMbt2odi_UCSZFLY-MEUZJPFBEY";

  return (
    <div className="mb-8 bg-slate-100/80 p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:bg-slate-800/60 dark:border-slate-700/80">
      <button
        onClick={onToggle}
        className="w-full flex justify-between items-center text-left font-bold text-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 rounded-md p-2 -m-2"
        aria-expanded={isVisible}
        aria-controls="map-container"
      >
        <span>Carte interactive des partenaires</span>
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
        <div id="map-container" className="mt-4 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700" style={{ height: '50vh', minHeight: '400px' }}>
          <iframe
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Carte interactive des partenaires CSE Airbus Atlantic"
          ></iframe>
        </div>
      )}
    </div>
  );
};

export default MapEmbed;