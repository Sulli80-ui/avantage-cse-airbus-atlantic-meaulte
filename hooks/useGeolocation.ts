import { useState, useEffect, useCallback, useRef } from 'react';

interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
}

interface GeolocationState {
  position: Coordinates | null;
  error: string | null;
  loading: boolean;
  permission: 'granted' | 'denied' | 'prompt' | null;
}

// Cache de position pour éviter les requêtes répétées
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
let cachedPosition: Coordinates | null = null;
let cacheTimestamp: number = 0;

export const useGeolocation = (autoRequest: boolean = false) => {
  const [state, setState] = useState<GeolocationState>({
    position: cachedPosition,
    error: null,
    loading: false,
    permission: null,
  });
  
  const watchIdRef = useRef<number | null>(null);

  const requestLocation = useCallback((forceRefresh: boolean = false) => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'La géolocalisation n\'est pas supportée par votre navigateur',
        loading: false,
      }));
      return;
    }

    // Utiliser le cache si disponible et non expiré
    const now = Date.now();
    if (!forceRefresh && cachedPosition && (now - cacheTimestamp) < CACHE_DURATION) {
      setState(prev => ({
        ...prev,
        position: cachedPosition,
        loading: false,
        error: null,
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        
        // Mettre à jour le cache
        cachedPosition = coords;
        cacheTimestamp = Date.now();
        
        setState({
          position: coords,
          error: null,
          loading: false,
          permission: 'granted',
        });
      },
      (error) => {
        let errorMessage = 'Erreur de géolocalisation';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permission de localisation refusée. Activez-la dans les paramètres du navigateur.';
            setState(prev => ({ ...prev, permission: 'denied' }));
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Position indisponible. Vérifiez votre connexion GPS.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Délai de localisation dépassé. Réessayez.';
            break;
        }

        setState(prev => ({
          ...prev,
          error: errorMessage,
          loading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0, // On gère le cache nous-mêmes
      }
    );
  }, []);

  // Suivre la position en temps réel
  const startWatching = useCallback(() => {
    if (!navigator.geolocation || watchIdRef.current !== null) {
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const coords: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };
        
        cachedPosition = coords;
        cacheTimestamp = Date.now();
        
        setState(prev => ({
          ...prev,
          position: coords,
          error: null,
        }));
      },
      (error) => {
        console.error('Watch position error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }, []);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Vérifier la permission au chargement
  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setState(prev => ({ ...prev, permission: result.state as 'granted' | 'denied' | 'prompt' }));
        
        // Si déjà autorisé et autoRequest activé, demander la position automatiquement
        if (result.state === 'granted' && autoRequest) {
          requestLocation();
        }
      }).catch(() => {
        // Permissions API non disponible, essayer quand même
        if (autoRequest) {
          requestLocation();
        }
      });
    } else if (autoRequest) {
      requestLocation();
    }
  }, [autoRequest, requestLocation]);

  // Nettoyer le watch au démontage
  useEffect(() => {
    return () => {
      stopWatching();
    };
  }, [stopWatching]);

  return {
    ...state,
    requestLocation,
    startWatching,
    stopWatching,
    clearCache: () => {
      cachedPosition = null;
      cacheTimestamp = 0;
    },
  };
};

// Fonction pour calculer la distance entre deux points (formule de Haversine)
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Rayon de la Terre en km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Arrondir à 1 décimale
};

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

// Fonction pour extraire les coordonnées GPS depuis une adresse (approximatif)
// En production, utiliser une vraie API de geocoding (Google Maps, Nominatim, etc.)
export const geocodeAddress = async (address: string): Promise<Coordinates | null> => {
  try {
    // Utiliser l'API Nominatim d'OpenStreetMap (gratuite)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'CSE-Airbus-App',
        },
      }
    );
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};
