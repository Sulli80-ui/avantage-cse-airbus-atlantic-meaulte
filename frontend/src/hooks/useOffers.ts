import { useState, useEffect, useCallback } from 'react';
import { Offer } from '../types';
import * as api from '../services/api';

export const useOffers = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const refreshOffers = useCallback(async () => {
    await fetchOffers();
  }, [fetchOffers]);

  const addOffer = useCallback(async (offer: Omit<Offer, 'id'>) => {
    try {
      const newOffer = await api.createOffer(offer);
      setOffers(prev => [newOffer, ...prev]);
    } catch (err) {
      console.error('Error adding offer:', err);
      throw err;
    }
  }, []);

  const updateOfferData = useCallback(async (offerId: string, offer: Offer) => {
    try {
      await api.updateOffer(offerId, offer);
      setOffers(prev => prev.map(o => (o.id === offerId ? offer : o)));
    } catch (err) {
      console.error('Error updating offer:', err);
      throw err;
    }
  }, []);

  const removeOffer = useCallback(async (offerId: string) => {
    try {
      await api.deleteOffer(offerId);
      setOffers(prev => prev.filter(o => o.id !== offerId));
    } catch (err) {
      console.error('Error deleting offer:', err);
      throw err;
    }
  }, []);

  return {
    offers,
    loading,
    error,
    refreshOffers,
    addOffer,
    updateOffer: updateOfferData,
    deleteOffer: removeOffer,
  };
};