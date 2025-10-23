export enum OfferCategory {
  SHOPPING = "Commerce",
  RESTAURATION = "Restauration",
  SERVICES = "Services & Maison",
  LOISIRS = "Loisirs & Sport",
  BILLETTERIE = "Billetterie",
  AUTOMOBILE = "Automobile",
  VOYAGES = "Voyages",
  BIEN_ETRE = "Bien-être & Soins",
  AUTRES = "Autres",
}

export interface Offer {
  id: string;
  name: string;
  address: string;
  phone?: string;
  promotion: string;
  howTo: string;
  category: OfferCategory;
  logoUrl?: string;
  backgroundImage?: string;
  createdAt?: string;
  latitude?: number;
  longitude?: number;
}

export interface Flyer {
  id: string;
  imageUrl: string;
  altText: string;
}