import React from 'react';
import { Offer } from '../types';

interface RouteToOfferProps {
  offer: Offer;
  userPosition: { latitude: number; longitude: number } | null;
}

const RouteToOffer: React.FC<RouteToOfferProps> = ({ offer, userPosition }) => {
  const handleGetDirections = () => {
    if (!offer.latitude || !offer.longitude) {
      alert('Coordonnées GPS non disponibles pour cette offre');
      return;
    }

    const destination = `${offer.latitude},${offer.longitude}`;
    
    if (userPosition) {
      // With user location - show route
      const origin = `${userPosition.latitude},${userPosition.longitude}`;
      window.open(
        `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`,
        '_blank'
      );
    } else {
      // Without user location - just show destination
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${destination}`,
        '_blank'
      );
    }
  };

  return (
    <button
      onClick={handleGetDirections}
      className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
      title="Obtenir l'itinéraire"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
      Itinéraire
    </button>
  );
};

export default RouteToOffer;