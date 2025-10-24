import { useState, useEffect, useCallback } from 'react';
import { Flyer } from '../types';
import * as api from '../services/api';

export const useFlyers = () => {
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFlyers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getFlyers();
      setFlyers(data);
    } catch (err) {
      setError((err as Error).message);
      console.error('Error fetching flyers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFlyers();
  }, [fetchFlyers]);

  const addFlyer = useCallback(async (flyer: Omit<Flyer, 'id'>) => {
    try {
      const newFlyer = await api.createFlyer(flyer);
      setFlyers(prev => [newFlyer, ...prev]);
    } catch (err) {
      console.error('Error adding flyer:', err);
      throw err;
    }
  }, []);

  const removeFlyers = useCallback(async (flyerIds: string[]) => {
    try {
      await api.deleteFlyers(flyerIds);
      setFlyers(prev => prev.filter(f => !flyerIds.includes(f.id)));
    } catch (err) {
      console.error('Error deleting flyers:', err);
      throw err;
    }
  }, []);

  return {
    flyers,
    loading: loading,
    loadingFlyers: loading,
    error,
    addFlyer,
    deleteFlyers: removeFlyers,
  };
}