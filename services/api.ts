// API Service for backend communication
// Use relative paths - the proxy will redirect /api/* to port 8001
const API_URL = '';

export interface Offer {
  id: string;
  name: string;
  address: string;
  phone?: string;
  promotion: string;
  howTo: string;
  category: string;
  logoUrl?: string;
  createdAt?: string;
}

export interface Flyer {
  id: string;
  imageUrl: string;
  altText: string;
}

// Auth
export const login = async (username: string, password: string) => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) throw new Error('Login failed');
  return response.json();
};

// Offers
export const getOffers = async (): Promise<Offer[]> => {
  const response = await fetch(`${API_URL}/api/offers`);
  if (!response.ok) throw new Error('Failed to fetch offers');
  return response.json();
};

export const createOffer = async (offer: Omit<Offer, 'id'>): Promise<Offer> => {
  const response = await fetch(`${API_URL}/api/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offer),
  });
  if (!response.ok) throw new Error('Failed to create offer');
  return response.json();
};

export const updateOffer = async (offerId: string, offer: Offer): Promise<void> => {
  const response = await fetch(`${API_URL}/api/offers/${offerId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(offer),
  });
  if (!response.ok) throw new Error('Failed to update offer');
};

export const deleteOffer = async (offerId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/offers/${offerId}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete offer');
};

// Flyers
export const getFlyers = async (): Promise<Flyer[]> => {
  const response = await fetch(`${API_URL}/api/flyers`);
  if (!response.ok) throw new Error('Failed to fetch flyers');
  return response.json();
};

export const createFlyer = async (flyer: Omit<Flyer, 'id'>): Promise<Flyer> => {
  const response = await fetch(`${API_URL}/api/flyers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(flyer),
  });
  if (!response.ok) throw new Error('Failed to create flyer');
  return response.json();
};

export const deleteFlyers = async (flyerIds: string[]): Promise<void> => {
  const response = await fetch(`${API_URL}/api/flyers`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(flyerIds),
  });
  if (!response.ok) throw new Error('Failed to delete flyers');
};
