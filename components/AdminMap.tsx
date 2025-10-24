import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Offer } from '../types';
import axios from 'axios';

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

interface AdminMapProps {
  offers: Offer[];
  onOfferUpdated?: () => void;
}

// Composant pour les marqueurs déplaçables
const DraggableMarker: React.FC<{
  offer: Offer;
  onPositionChange: (offerId: string, newLat: number, newLng: number) => void;
}> = ({ offer, onPositionChange }) => {
  const [position, setPosition] = useState<[number, number]>([
    offer.latitude!,
    offer.longitude!,
  ]);
  const [isDragging, setIsDragging] = useState(false);

  const markerRef = React.useRef<L.Marker>(null);

  const eventHandlers = useMemo(
    () => ({
      dragstart: () => {
        setIsDragging(true);
      },
      dragend: () => {
        const marker = markerRef.current;
        if (marker != null) {
          const newPos = marker.getLatLng();
          setPosition([newPos.lat, newPos.lng]);
          setIsDragging(false);
          onPositionChange(offer.id, newPos.lat, newPos.lng);
        }
      },
    }),
    [offer.id, onPositionChange]
  );

  // Icône personnalisée pour marqueur en mode édition
  const editIcon = useMemo(() => {
    const color = isDragging ? '#ef4444' : '#f59e0b';
    const svgIcon = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36">
        <path fill="${color}" stroke="#fff" stroke-width="2" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5" fill="#fff"/>
        ${isDragging ? '<text x="12" y="9" text-anchor="middle" dy=".3em" font-size="6" fill="#ef4444">✋</text>' : '<text x="12" y="9" text-anchor="middle" dy=".3em" font-size="6" fill="#f59e0b">✏️</text>'}
      </svg>
    `;

    return L.divIcon({
      html: svgIcon,
      className: 'custom-marker-draggable',
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });
  }, [isDragging]);

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
      icon={editIcon}
    >
      <Popup maxWidth={300}>
        <div className="p-3">
          <h3 className="font-bold text-lg text-slate-800 mb-2">{offer.name}</h3>
          <span className="inline-block px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-800 mb-2">
            ✏️ Mode Édition
          </span>
          <p className="text-sm text-slate-600 mb-2">📍 {offer.address}</p>
          <p className="text-xs text-slate-500 mb-2">
            🗺️ GPS: {position[0].toFixed(6)}, {position[1].toFixed(6)}
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded p-2 text-xs text-amber-800">
            💡 <strong>Astuce:</strong> Faites glisser le marqueur pour repositionner l'offre
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

const AdminMap: React.FC<AdminMapProps> = ({ offers, onOfferUpdated }) => {
  const [editMode, setEditMode] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filtrer les offres avec coordonnées
  const offersWithCoords = useMemo(
    () =>
      offers.filter(
        (offer) =>
          offer.latitude != null &&
          offer.longitude != null &&
          !isNaN(offer.latitude) &&
          !isNaN(offer.longitude)
      ),
    [offers]
  );

  // Centre de la carte
  const mapCenter: [number, number] = useMemo(() => {
    if (offersWithCoords.length > 0) {
      const avgLat =
        offersWithCoords.reduce((sum, offer) => sum + offer.latitude!, 0) /
        offersWithCoords.length;
      const avgLon =
        offersWithCoords.reduce((sum, offer) => sum + offer.longitude!, 0) /
        offersWithCoords.length;
      return [avgLat, avgLon];
    }
    return [50.0032, 2.6518]; // Albert par défaut
  }, [offersWithCoords]);

  const handlePositionChange = useCallback(
    async (offerId: string, newLat: number, newLng: number) => {
      setIsSaving(true);
      setMessage(null);

      try {
        // Trouver l'offre
        const offer = offers.find((o) => o.id === offerId);
        if (!offer) {
          throw new Error('Offre non trouvée');
        }

        // Préparer les données de mise à jour
        const updateData = { ...offer };
        delete (updateData as any).id;
        delete (updateData as any)._id;
        updateData.latitude = newLat;
        updateData.longitude = newLng;

        // Envoyer la mise à jour
        const response = await axios.put(`/api/offers/${offerId}`, updateData);

        if (response.data.success) {
          setMessage({
            type: 'success',
            text: `✅ Position mise à jour pour "${offer.name}"`,
          });

          // Appeler le callback si fourni
          if (onOfferUpdated) {
            onOfferUpdated();
          }

          // Effacer le message après 3 secondes
          setTimeout(() => setMessage(null), 3000);
        }
      } catch (error: any) {
        console.error('Erreur lors de la mise à jour:', error);
        setMessage({
          type: 'error',
          text: `❌ Erreur: ${error.response?.data?.detail || error.message}`,
        });
        setTimeout(() => setMessage(null), 5000);
      } finally {
        setIsSaving(false);
      }
    },
    [offers, onOfferUpdated]
  );

  return (
    <div className="space-y-4">
      {/* En-tête et contrôles */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-1">
              🗺️ Éditeur de Carte GPS
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Déplacez les marqueurs pour corriger les positions des offres
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isSaving && (
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
                <span className="text-sm">Sauvegarde...</span>
              </div>
            )}
          </div>
        </div>

        {/* Message de statut */}
        {message && (
          <div
            className={`mt-3 p-3 rounded-lg text-sm ${
              message.type === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-700'
                : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-700'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
          📖 Mode d'emploi
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
          <li>• <strong>Déplacer:</strong> Cliquez et faites glisser un marqueur</li>
          <li>• <strong>Sauvegarder:</strong> Relâchez le marqueur (sauvegarde automatique)</li>
          <li>• <strong>Zoom:</strong> Molette de la souris ou boutons +/-</li>
          <li>• <strong>Déplacer la carte:</strong> Cliquez et glissez en dehors des marqueurs</li>
        </ul>
      </div>

      {/* Carte */}
      <div className="relative rounded-lg overflow-hidden shadow-lg border-2 border-amber-300 dark:border-amber-600">
        <MapContainer
          center={mapCenter}
          zoom={12}
          style={{ height: '600px', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Marqueurs déplaçables */}
          {offersWithCoords.map((offer) => (
            <DraggableMarker
              key={offer.id}
              offer={offer}
              onPositionChange={handlePositionChange}
            />
          ))}
        </MapContainer>

        {/* Badge "Mode Édition" */}
        <div className="absolute top-4 left-4 bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg font-semibold z-[1000] flex items-center gap-2">
          <span className="animate-pulse">✏️</span>
          Mode Édition GPS Active
        </div>

        {/* Compteur */}
        <div className="absolute top-4 right-4 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-[1000]">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            📍 {offersWithCoords.length} offres éditables
          </p>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {offersWithCoords.length}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Offres localisées</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold text-slate-600 dark:text-slate-400">
            {offers.length - offersWithCoords.length}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Sans coordonnées</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border border-slate-200 dark:border-slate-700">
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {Math.round((offersWithCoords.length / offers.length) * 100)}%
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Couverture GPS</p>
        </div>
      </div>
    </div>
  );
};

export default AdminMap;
