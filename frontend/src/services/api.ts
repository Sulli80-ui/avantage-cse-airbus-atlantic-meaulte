import Constants from 'expo-constants';
import { Offer, Flyer, LoginCredentials, ApiResponse } from '../types';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Network error');
  }
  return response.json();
};

// Auth
export const login = async (username: string, password: string): Promise<ApiResponse<any>> => {
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await handleResponse(response);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
};

// Offers
export const getOffers = async (): Promise<Offer[]> => {
  const response = await fetch(`${API_URL}/api/offers`);
  return handleResponse(response);
};

export const createOffer = async (offer: Omit<Offer, 'id'>): Promise<Offer> => {
  const response = await fetch(`${API_URL}/api/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offer),
  });
  return handleResponse(response);
};

export const updateOffer = async (offerId: string, offer: Offer): Promise<void> => {
  const response = await fetch(`${API_URL}/api/offers/${offerId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offer),
  });
  return handleResponse(response);
};

export const deleteOffer = async (offerId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/offers/${offerId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};

// Flyers
export const getFlyers = async (): Promise<Flyer[]> => {
  const response = await fetch(`${API_URL}/api/flyers`);
  return handleResponse(response);
};

export const createFlyer = async (flyer: Omit<Flyer, 'id'>): Promise<Flyer> => {
  const response = await fetch(`${API_URL}/api/flyers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(flyer),
  });
  return handleResponse(response);
};

export const deleteFlyers = async (flyerIds: string[]): Promise<void> => {
  const response = await fetch(`${API_URL}/api/flyers`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(flyerIds),
  });
  return handleResponse(response);
};