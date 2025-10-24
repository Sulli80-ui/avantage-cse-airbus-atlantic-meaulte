import React, { useEffect, useState, useMemo, useCallback, memo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Offer } from '../types';

// Fix pour les icônes Leaflet avec Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: iconShadow,
});

interface InteractiveMapProps {
  offers: Offer[];
  userPosition: { latitude: number; longitude: number; accuracy?: number } | null;
  onOfferClick?: (offer: Offer) => void;
  height?: string;
  enableClustering?: boolean;
}

// Composant pour centrer automatiquement la carte (optimisé avec memo)
const MapController = memo<{ center: [number, number]; zoom: number }>(({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom, {
      animate: true,
      duration: 0.5,
    });
  }, [center, zoom, map]);
  
  return null;
});

const InteractiveMap: React.FC<InteractiveMapProps> = memo(({ 
  offers, 
  userPosition, 
  onOfferClick,
  height = '500px',
  enableClustering = false,
}) => {
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  // Filtrer les offres avec coordonnées (optimisé)
  const offersWithCoords = useMemo(() => 
    offers.filter(offer => 
      offer.latitude != null && 
      offer.longitude != null &&
      !isNaN(offer.latitude) &&
      !isNaN(offer.longitude)
    ),
    [offers]
  );

  // Définir le centre de la carte avec calcul optimisé
  const mapCenter: [number, number] = useMemo(() => {
    if (userPosition) {
      return [userPosition.latitude, userPosition.longitude];
    }
    
    // Calculer le centre géographique de toutes les offres
    if (offersWithCoords.length > 0) {
      const avgLat = offersWithCoords.reduce((sum, offer) => sum + offer.latitude!, 0) / offersWithCoords.length;
      const avgLon = offersWithCoords.reduce((sum, offer) => sum + offer.longitude!, 0) / offersWithCoords.length;
      return [avgLat, avgLon];
    }
    
    // Par défaut : Albert (80) - centre de la région Somme
    return [50.0032, 2.6518];
  }, [userPosition, offersWithCoords]);

  // Cache des icônes pour éviter de les recréer à chaque rendu
  const iconCache = useMemo(() => {
    const cache: Record<string, L.DivIcon> = {};
    const colorMap: Record<string, string> = {
      'Commerce': '#0ea5e9',
      'Restauration': '#f59e0b',
      'Services & Maison': '#6366f1',
      'Loisirs & Sport': '#14b8a6',
      'Billetterie': '#a855f7',
      'Automobile': '#64748b',
      'Voyages': '#06b6d4',
      'Bien-être & Soins': '#10b981',
      'Autres': '#9ca3af',
    };

    Object.keys(colorMap).forEach(category => {
      const color = colorMap[category];
      const svgIcon = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
          <path fill="${color}" stroke="#fff" stroke-width="2" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
          <circle cx="12" cy="9" r="2.5" fill="#fff"/>
        </svg>
      `;

      cache[category] = L.divIcon({
        html: svgIcon,
        className: 'custom-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });
    });

    return cache;
  }, []);

  // Créer des icônes personnalisées pour les catégories (optimisé avec cache)
  const getMarkerIcon = useCallback((category: string) => {
    return iconCache[category] || iconCache['Autres'];
  }, [iconCache]);

  // Icône pour la position de l'utilisateur (memo)
  const userIcon = useMemo(() => {
    const accuracy = userPosition?.accuracy || 0;
    const radiusText = accuracy > 0 ? `±${Math.round(accuracy)}m` : '';
    
    return L.divIcon({
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="40" height="40">
          <circle cx="12" cy="12" r="8" fill="#3b82f6" opacity="0.3"/>
          <circle cx="12" cy="12" r="4" fill="#3b82f6" stroke="#fff" stroke-width="2"/>
        </svg>
        ${radiusText ? `<div style="position:absolute;top:42px;left:50%;transform:translateX(-50%);font-size:10px;background:rgba(59,130,246,0.9);color:white;padding:2px 4px;border-radius:3px;white-space:nowrap;">${radiusText}</div>` : ''}
      `,
      className: 'user-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  }, [userPosition]);

  const handleMarkerClick = useCallback((offer: Offer) => {
    setSelectedOffer(offer);
    if (onOfferClick) {
      onOfferClick(offer);
    }
  }, [onOfferClick]);

  const getDirections = useCallback((offer: Offer) => {
    if (offer.latitude && offer.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${offer.latitude},${offer.longitude}`;
      window.open(url, '_blank');
    }
  }, []);

  if (offersWithCoords.length === 0 && !userPosition) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-8 text-center" style={{ height }}>
        <p className="text-slate-600 dark:text-slate-400">
          🗺️ Aucune offre avec localisation disponible pour le moment.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
          Les coordonnées GPS sont en cours d'ajout aux offres partenaires.
        </p>
      </div>
    );
  }

  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={userPosition ? 13 : 10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapController center={mapCenter} zoom={userPosition ? 13 : 10} />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Marqueur de l'utilisateur */}
        {userPosition && (
          <Marker 
            position={[userPosition.latitude, userPosition.longitude]}
            icon={userIcon}
          >
            <Popup>
              <div className="text-center p-2">
                <strong className="text-blue-600">📍 Vous êtes ici</strong>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Marqueurs des offres */}
        {offersWithCoords.map(offer => (
          <Marker
            key={offer.id}
            position={[offer.latitude!, offer.longitude!]}
            icon={getMarkerIcon(offer.category)}
            eventHandlers={{
              click: () => handleMarkerClick(offer),
            }}
          >
            <Popup maxWidth={300}>
              <div className="p-2">
                <h3 className="font-bold text-lg text-slate-800 mb-1">{offer.name}</h3>
                <span className="inline-block px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 mb-2">
                  {offer.category}
                </span>
                <p className="text-sm text-slate-600 mb-2">
                  📍 {offer.address}
                </p>
                {offer.phone && (
                  <p className="text-sm text-slate-600 mb-2">
                    📞 {offer.phone}
                  </p>
                )}
                <p className="text-sm font-semibold text-rose-600 mb-3">
                  🎁 {offer.promotion}
                </p>
                <button
                  onClick={() => getDirections(offer)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
                >
                  🧭 Itinéraire
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Légende */}
      <div className="absolute bottom-4 right-4 bg-white dark:bg-slate-800 p-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-[1000]">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          📊 Légende
        </p>
        <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Votre position</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-rose-500 rounded-sm"></div>
            <span>{offersWithCoords.length} offres</span>
          </div>
        </div>
      </div>

      {/* Compteur d'offres */}
      <div className="absolute top-4 left-4 bg-white dark:bg-slate-800 px-3 py-2 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-[1000]">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          🗺️ {offersWithCoords.length} partenaires localisés
        </p>
      </div>
    </div>
  );
});

export default InteractiveMap;
