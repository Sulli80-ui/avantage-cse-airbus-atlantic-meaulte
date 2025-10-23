import { useState, useCallback, useEffect } from 'react';
import { Flyer } from '../types';
import * as api from '../services/api';

export const useFlyers = () => {
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch flyers from API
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
      setFlyers(prevFlyers => [...prevFlyers, newFlyer]);
      return newFlyer;
    } catch (err) {
      console.error('Error adding flyer:', err);
      throw err;
    }
  }, []);

  const deleteFlyers = useCallback(async (flyerIds: string[]) => {
    try {
      await api.deleteFlyers(flyerIds);
      setFlyers(prevFlyers => prevFlyers.filter(flyer => !flyerIds.includes(flyer.id)));
    } catch (err) {
      console.error('Error deleting flyers:', err);
      throw err;
    }
  }, []);

  return { flyers, loading, error, addFlyer, deleteFlyers, refreshFlyers: fetchFlyers };
};