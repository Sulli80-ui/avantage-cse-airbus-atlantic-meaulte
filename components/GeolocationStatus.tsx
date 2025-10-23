import React, { useMemo } from 'react';

interface GeolocationStatusProps {
  position: { latitude: number; longitude: number; accuracy?: number; timestamp?: number } | null;
  error: string | null;
  loading: boolean;
  permission: 'granted' | 'denied' | 'prompt' | null;
  onRequestLocation: () => void;
  onClearCache?: () => void;
}

const GeolocationStatus: React.FC<GeolocationStatusProps> = ({
  position,
  error,
  loading,
  permission,
  onRequestLocation,
  onClearCache,
}) => {
  // Calculer l'âge de la position
  const positionAge = useMemo(() => {
    if (!position?.timestamp) return null;
    const ageMs = Date.now() - position.timestamp;
    const ageMinutes = Math.floor(ageMs / 60000);
    if (ageMinutes < 1) return 'À l\'instant';
    if (ageMinutes < 60) return `Il y a ${ageMinutes} min`;
    const ageHours = Math.floor(ageMinutes / 60);
    return `Il y a ${ageHours}h`;
  }, [position?.timestamp]);

  // Déterminer la qualité du signal GPS
  const signalQuality = useMemo(() => {
    if (!position?.accuracy) return null;
    if (position.accuracy < 50) return { level: 'excellent', color: 'text-green-600 dark:text-green-400', icon: '📶' };
    if (position.accuracy < 100) return { level: 'bon', color: 'text-blue-600 dark:text-blue-400', icon: '📡' };
    if (position.accuracy < 500) return { level: 'moyen', color: 'text-yellow-600 dark:text-yellow-400', icon: '📊' };
    return { level: 'faible', color: 'text-orange-600 dark:text-orange-400', icon: '⚠️' };
  }, [position?.accuracy]);

  if (permission === 'denied') {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🚫</span>
          <div className="flex-1">
            <h3 className="font-semibold text-red-800 dark:text-red-200 mb-1">
              Géolocalisation désactivée
            </h3>
            <p className="text-sm text-red-700 dark:text-red-300 mb-2">
              Vous avez refusé l'accès à votre position. Pour activer le tri par distance et voir votre position sur la carte :
            </p>
            <ol className="text-xs text-red-600 dark:text-red-400 list-decimal list-inside space-y-1">
              <li>Cliquez sur l'icône 🔒 ou ⓘ dans la barre d'adresse</li>
              <li>Autorisez l'accès à votre position</li>
              <li>Rechargez la page</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  if (error && permission !== 'prompt') {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">
              Erreur de géolocalisation
            </h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2">
              {error}
            </p>
            <button
              onClick={onRequestLocation}
              className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 dark:bg-yellow-500 dark:hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              🔄 Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="animate-spin text-2xl">🌍</div>
          <div className="flex-1">
            <h3 className="font-semibold text-blue-800 dark:text-blue-200">
              Localisation en cours...
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Recherche de votre position GPS
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (position) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📍</span>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-green-800 dark:text-green-200">
                Position détectée
              </h3>
              <div className="flex gap-2">
                {onClearCache && (
                  <button
                    onClick={onClearCache}
                    className="px-3 py-1 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded text-xs font-medium transition-colors"
                    title="Effacer le cache"
                  >
                    🗑️
                  </button>
                )}
                <button
                  onClick={onRequestLocation}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white rounded text-xs font-medium transition-colors"
                >
                  🔄 Actualiser
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-green-700 dark:text-green-300">
                <span className="font-medium">Coordonnées:</span>
                <br />
                <span className="text-xs font-mono">
                  {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}
                </span>
              </div>
              {signalQuality && (
                <div className={signalQuality.color}>
                  <span className="font-medium">{signalQuality.icon} Signal:</span>
                  <br />
                  <span className="text-xs">
                    {signalQuality.level} (±{Math.round(position.accuracy!)}m)
                  </span>
                </div>
              )}
              {positionAge && (
                <div className="text-green-700 dark:text-green-300 col-span-2">
                  <span className="font-medium">⏰ Dernière mise à jour:</span>
                  <span className="text-xs ml-2">{positionAge}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (permission === 'prompt' || permission === null) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📍</span>
          <div className="flex-1">
            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-1">
              Activer la géolocalisation
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
              Activez votre position pour trier les offres par distance et voir votre localisation sur la carte.
            </p>
            <button
              onClick={onRequestLocation}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              📍 Activer ma position
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default GeolocationStatus;
