import { useState, useCallback, useEffect } from 'react';
import { Offer } from '../types';
import { INITIAL_OFFERS } from '../constants';

const OFFERS_STORAGE_KEY = 'cse-app-offers';

// Helper function to ensure all offers have a createdAt property for sorting.
// This acts as a mini-migration for data already in localStorage.
const ensureOffersHaveCreationDate = (offers: Offer[]): Offer[] => {
  return offers.map(offer => ({
    ...offer,
    createdAt: offer.createdAt || new Date(0).toISOString(), // Assign a default old date if missing
  }));
};

export const useOffers = () => {
  const [offers, setOffers] = useState<Offer[]>(() => {
    try {
      const storedOffers = window.localStorage.getItem(OFFERS_STORAGE_KEY);
      const initialOffers = storedOffers ? JSON.parse(storedOffers) : INITIAL_OFFERS;
      return ensureOffersHaveCreationDate(initialOffers);
    } catch (error) {
      console.error("Failed to parse offers from localStorage", error);
      return ensureOffersHaveCreationDate(INITIAL_OFFERS);
    }
  });

  // FIX: Corrected the syntax of the try...catch block.
  useEffect(() => {
    try {
      window.localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers));
    } catch (error) {
      console.error("Failed to save offers to localStorage", error);
    }
  }, [offers]);


  const addOffer = useCallback((offer: Omit<Offer, 'id' | 'createdAt'>) => {
    setOffers(prevOffers => [
      { ...offer, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
      ...prevOffers
    ]);
  }, []);

  const updateOffer = useCallback((updatedOffer: Offer) => {
    setOffers(prevOffers =>
      prevOffers.map(offer =>
        offer.id === updatedOffer.id ? updatedOffer : offer
      )
    );
  }, []);

  const deleteOffer = useCallback((offerId: string) => {
    setOffers(prevOffers => prevOffers.filter(offer => offer.id !== offerId));
  }, []);

  return { offers, addOffer, updateOffer, deleteOffer };
};