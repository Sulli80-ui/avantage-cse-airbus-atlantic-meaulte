import { useState, useEffect, useCallback } from 'react';
import { Flyer } from '../types';
import { INITIAL_FLYERS } from '../constants';

const FLYERS_STORAGE_KEY = 'cse-app-flyers';

export const useFlyers = () => {
  const [flyers, setFlyers] = useState<Flyer[]>(() => {
    try {
      const storedFlyers = window.localStorage.getItem(FLYERS_STORAGE_KEY);
      if (storedFlyers) {
        const parsedFlyers = JSON.parse(storedFlyers);
        // Add validation to ensure we're dealing with an array
        if (Array.isArray(parsedFlyers)) {
          return parsedFlyers;
        }
      }
    } catch (error) {
      console.error("Failed to parse flyers from localStorage", error);
      // If parsing fails, the data is likely corrupt, so we clear it.
      window.localStorage.removeItem(FLYERS_STORAGE_KEY);
    }
    return INITIAL_FLYERS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(FLYERS_STORAGE_KEY, JSON.stringify(flyers));
    } catch (error) {
      console.error("Failed to save flyers to localStorage", error);
    }
  }, [flyers]);

  const addFlyer = useCallback((flyerData: Omit<Flyer, 'id'>) => {
    setFlyers(prevFlyers => {
      const newFlyer: Flyer = {
        id: crypto.randomUUID(),
        imageUrl: flyerData.imageUrl,
        altText: flyerData.altText,
      };
      // Prepend new flyer to show it first
      return [newFlyer, ...prevFlyers];
    });
  }, []);

  const deleteFlyers = useCallback((flyerIds: string[]) => {
    setFlyers(prevFlyers => prevFlyers.filter(flyer => !flyerIds.includes(flyer.id)));
  }, []);

  return { flyers, addFlyer, deleteFlyers };
};