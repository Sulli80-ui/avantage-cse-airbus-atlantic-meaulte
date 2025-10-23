import { useState, useCallback, useEffect } from 'react';
import { Offer } from '../types';
import * as api from '../services/api';

export const useOffers = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch offers from API
  const fetchOffers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getOffers();
      setOffers(data);
    } catch (err) {
      setError((err as Error).message);
      console.error('Error fetching offers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const addOffer = useCallback(async (offer: Omit<Offer, 'id' | 'createdAt'>) => {
    try {
      const newOffer = await api.createOffer(offer);
      setOffers(prevOffers => [newOffer, ...prevOffers]);
      return newOffer;
    } catch (err) {
      console.error('Error adding offer:', err);
      throw err;
    }
  }, []);

  const updateOffer = useCallback(async (updatedOffer: Offer) => {
    try {
      await api.updateOffer(updatedOffer.id, updatedOffer);
      setOffers(prevOffers =>
        prevOffers.map(offer =>
          offer.id === updatedOffer.id ? updatedOffer : offer
        )
      );
    } catch (err) {
      console.error('Error updating offer:', err);
      throw err;
    }
  }, []);

  const deleteOffer = useCallback(async (offerId: string) => {
    try {
      await api.deleteOffer(offerId);
      setOffers(prevOffers => prevOffers.filter(offer => offer.id !== offerId));
    } catch (err) {
      console.error('Error deleting offer:', err);
      throw err;
    }
  }, []);

  return { offers, loading, error, addOffer, updateOffer, deleteOffer, refreshOffers: fetchOffers };
};