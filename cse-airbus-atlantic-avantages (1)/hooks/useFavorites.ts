import { useState, useCallback, useEffect } from 'react';

const FAVORITES_STORAGE_KEY = 'cse-app-favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const storedFavorites = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      return storedFavorites ? JSON.parse(storedFavorites) : [];
    } catch (error) {
      console.error("Failed to parse favorites from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error("Failed to save favorites to localStorage", error);
    }
  }, [favorites]);

  const toggleFavorite = useCallback((offerId: string) => {
    setFavorites(prevFavorites => {
      if (prevFavorites.includes(offerId)) {
        return prevFavorites.filter(id => id !== offerId);
      } else {
        return [...prevFavorites, offerId];
      }
    });
  }, []);

  return { favorites, toggleFavorite };
};
