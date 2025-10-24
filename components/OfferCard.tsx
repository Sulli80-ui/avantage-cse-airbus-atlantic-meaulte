import React from 'react';
import { Offer, OfferCategory } from '../types';
import { LocationIcon, PhoneIcon, InfoIcon, TagIcon, StarIcon } from './icons';
import LazyImage from './LazyImage';
import RouteToOffer from './RouteToOffer';

interface OfferCardProps {
  offer: Offer;
  isAdmin: boolean;
  isFavorite: boolean;
  onEdit: (offer: Offer) => void;
  onDelete: (offerId: string) => void;
  onToggleFavorite: (offerId: string) => void;
  onShare?: (offer: Offer) => void;
  distance?: number | null;
  viewMode?: 'grid' | 'list';
  userPosition?: { latitude: number; longitude: number } | null;
}

const categoryColorMap: Record<OfferCategory, { border: string, bg: string, text: string, darkBg: string, darkText: string }> = {
    [OfferCategory.SHOPPING]: { border: 'border-sky-500', bg: 'bg-sky-100', text: 'text-sky-800', darkBg: 'dark:bg-sky-900/60', darkText: 'dark:text-sky-200' },
    [OfferCategory.RESTAURATION]: { border: 'border-amber-500', bg: 'bg-amber-100', text: 'text-amber-800', darkBg: 'dark:bg-amber-900/60', darkText: 'dark:text-amber-200' },
    [OfferCategory.SERVICES]: { border: 'border-indigo-500', bg: 'bg-indigo-100', text: 'text-indigo-800', darkBg: 'dark:bg-indigo-900/60', darkText: 'dark:text-indigo-200' },
    [OfferCategory.LOISIRS]: { border: 'border-teal-500', bg: 'bg-teal-100', text: 'text-teal-800', darkBg: 'dark:bg-teal-900/60', darkText: 'dark:text-teal-200' },
    [OfferCategory.BILLETTERIE]: { border: 'border-purple-500', bg: 'bg-purple-100', text: 'text-purple-800', darkBg: 'dark:bg-purple-900/60', darkText: 'dark:text-purple-200' },
    [OfferCategory.AUTOMOBILE]: { border: 'border-slate-500', bg: 'bg-slate-100', text: 'text-slate-800', darkBg: 'dark:bg-slate-700/60', darkText: 'dark:text-slate-200' },
    [OfferCategory.VOYAGES]: { border: 'border-cyan-500', bg: 'bg-cyan-100', text: 'text-cyan-800', darkBg: 'dark:bg-cyan-900/60', darkText: 'dark:text-cyan-200' },
    [OfferCategory.BIEN_ETRE]: { border: 'border-emerald-500', bg: 'bg-emerald-100', text: 'text-emerald-800', darkBg: 'dark:bg-emerald-900/60', darkText: 'dark:text-emerald-200' },
    [OfferCategory.AUTRES]: { border: 'border-gray-400', bg: 'bg-gray-100', text: 'text-gray-800', darkBg: 'dark:bg-gray-700/60', darkText: 'dark:text-gray-200' },
};

const OfferCard: React.FC<OfferCardProps> = ({ offer, isAdmin, isFavorite, onEdit, onDelete, onToggleFavorite, onShare, distance, viewMode = 'grid', userPosition }) => {
  const categoryStyle = categoryColorMap[offer.category] || categoryColorMap[OfferCategory.AUTRES];

  const hasBackgroundImage = !!(offer as any).backgroundImage;

  const containerClasses = viewMode === 'list'
    ? `bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-row items-center border border-slate-200/80 border-l-4 ${categoryStyle.border} animate-fade-in dark:bg-slate-800 dark:border-slate-700 dark:hover:shadow-xl dark:hover:shadow-slate-700/50 ${hasBackgroundImage ? 'relative' : ''}`
    : `bg-white rounded-xl shadow-md overflow-hidden transform hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col border border-slate-200/80 border-l-4 ${categoryStyle.border} animate-fade-in dark:bg-slate-800 dark:border-slate-700 dark:hover:shadow-xl dark:hover:shadow-slate-700/50 ${hasBackgroundImage ? 'relative' : ''}`;

  return (
    <div 
      className={containerClasses}
      style={hasBackgroundImage ? {
        backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.98) 100%), url(${(offer as any).backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      } : {}}
    >
      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start mb-4 gap-4">
            <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1">{offer.name}</h3>
                {distance !== undefined && distance !== null && (
                  <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1 mt-1">
                    📍 {distance} km
                  </div>
                )}
            </div>
            {offer.logoUrl && (
                <div className="flex-shrink-0 w-16 h-16 bg-white dark:bg-slate-700 rounded-lg p-2 shadow-sm border border-slate-200 dark:border-slate-600">
                    <img 
                        src={offer.logoUrl} 
                        alt={`Logo ${offer.name}`} 
                        className="w-full h-full object-contain"
                        loading="lazy"
                        onError={(e) => {
                            // Si l'image ne charge pas, afficher les initiales
                            const parent = e.currentTarget.parentElement;
                            if (parent) {
                                parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold text-lg">${offer.name.substring(0, 2).toUpperCase()}</div>`;
                            }
                        }}
                    />
                </div>
            )}
        </div>
        <div className="space-y-3 text-slate-600 dark:text-slate-300">
          <div className="flex items-start">
            <TagIcon className="h-5 w-5 mr-3 mt-1 text-rose-500 dark:text-rose-400 flex-shrink-0" />
            <p className="font-semibold text-rose-600 dark:text-rose-400">{offer.promotion}</p>
          </div>
          <div className="flex items-start">
            <InfoIcon className="h-5 w-5 mr-3 mt-1 text-sky-500 dark:text-sky-400 flex-shrink-0" />
            <p>{offer.howTo}</p>
          </div>
          <div className="flex items-start">
            <LocationIcon className="h-5 w-5 mr-3 mt-1 text-slate-400 dark:text-slate-500 flex-shrink-0" />
            <p>{offer.address}</p>
          </div>
          {offer.phone && (
            <div className="flex items-start">
              <PhoneIcon className="h-5 w-5 mr-3 mt-1 text-slate-400 dark:text-slate-500 flex-shrink-0" />
              <p>{offer.phone}</p>
            </div>
          )}
        </div>
      </div>
      <div className="bg-slate-50 p-4 border-t border-slate-200/80 dark:bg-slate-800/50 dark:border-slate-700 flex justify-between items-center">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.darkBg} ${categoryStyle.darkText}`}>{offer.category}</span>
        <div className="flex items-center">
            {isAdmin && (
              <div className="flex space-x-2 mr-3">
                <button onClick={() => onEdit(offer)} className="text-sm text-sky-600 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 font-medium">Modifier</button>
                <button onClick={() => onDelete(offer.id)} className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium">Supprimer</button>
              </div>
            )}
            <div className="flex items-center gap-2">
                {offer.latitude && offer.longitude && (
                  <RouteToOffer offer={offer} userPosition={userPosition || null} />
                )}
                {onShare && (
                  <button 
                    onClick={() => onShare(offer)} 
                    className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300" 
                    aria-label="Partager l'offre"
                    title="Partager"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                  </button>
                )}
                <button onClick={() => onToggleFavorite(offer.id)} className="text-amber-400 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300" aria-label="Mettre en favori">
                    <StarIcon className="h-6 w-6" solid={isFavorite} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default OfferCard;