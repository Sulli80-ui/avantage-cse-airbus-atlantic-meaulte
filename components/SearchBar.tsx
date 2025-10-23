import React, { useState, useEffect, useRef } from 'react';
import { OfferCategory } from '../types';
import { StarIcon } from './icons';

interface SearchBarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCategory: OfferCategory | null;
  setSelectedCategory: (category: OfferCategory | null) => void;
  showCategories: boolean;
  sortOrder: string;
  setSortOrder: (order: string) => void;
  showFavorites: boolean;
  setShowFavorites: (show: boolean) => void;
  hasGeolocation?: boolean;
  onRequestLocation?: () => void;
}

const categories = Object.values(OfferCategory).filter(c => c !== OfferCategory.BILLETTERIE);

const SearchBar: React.FC<SearchBarProps> = ({ 
  searchTerm, setSearchTerm, 
  selectedCategory, setSelectedCategory, 
  showCategories, 
  sortOrder, setSortOrder,
  showFavorites, setShowFavorites,
  hasGeolocation = false,
  onRequestLocation
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const controlSearchBar = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsExpanded(false);
      } else {
        setIsExpanded(true);
      }
      lastScrollY.current = currentScrollY <= 0 ? 0 : currentScrollY;
    };

    window.addEventListener('scroll', controlSearchBar);
    return () => {
      window.removeEventListener('scroll', controlSearchBar);
    };
  }, []);

  return (
    <div className={`bg-slate-100/60 backdrop-blur-sm p-4 rounded-2xl shadow-sm mb-8 sticky top-[76px] z-30 border border-slate-200/80 transition-all duration-300 ease-in-out dark:bg-slate-800/60 dark:border-slate-700/80`}>
        <div className="flex flex-col sm:flex-row gap-4">
            <input
                type="text"
                placeholder="Rechercher une offre, un lieu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 transition duration-200 bg-white/50 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400"
            />
            <div className="flex items-center gap-2">
                 <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full sm:w-auto px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-200 bg-white/50 appearance-none text-slate-700 dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-200"
                >
                    <option value="default">Trier par: Pertinence</option>
                    <option value="newest">Trier par: Nouveautés</option>
                    <option value="alpha-asc">Trier par: A-Z</option>
                    <option value="alpha-desc">Trier par: Z-A</option>
                    <option value="distance" disabled={!hasGeolocation}>Trier par: Distance {!hasGeolocation && '🔒'}</option>
                </select>
                {!hasGeolocation && onRequestLocation && (
                  <button
                    onClick={onRequestLocation}
                    className="p-3 border border-slate-300 rounded-lg transition duration-200 bg-white/50 text-slate-600 hover:bg-blue-100 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600 dark:border-slate-600"
                    title="Activer la géolocalisation"
                    aria-label="Activer la géolocalisation"
                  >
                    📍
                  </button>
                )}
                <button
                    onClick={() => setShowFavorites(!showFavorites)}
                    className={`p-3 border border-slate-300 rounded-lg transition duration-200 dark:border-slate-600 ${
                        showFavorites ? 'bg-amber-400 text-white ring-2 ring-amber-500' : 'bg-white/50 text-slate-600 hover:bg-amber-100 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600'
                    }`}
                    aria-label="Afficher les favoris"
                >
                    <StarIcon className="h-6 w-6" solid={showFavorites} />
                </button>
            </div>
        </div>
        {showCategories && (
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-96 mt-4 opacity-100' : 'max-h-0 mt-0 opacity-0'}`}>
              <div className="flex flex-wrap gap-2">
                  <button
                      onClick={() => setSelectedCategory(null)}
                      className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
                      selectedCategory === null
                          ? 'bg-rose-600 text-white shadow'
                          : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 dark:border-slate-600'
                      }`}
                  >
                      Toutes
                  </button>
                  {categories.map((category) => (
                      <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
                          selectedCategory === category
                              ? 'bg-rose-600 text-white shadow'
                              : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 dark:border-slate-600'
                          }`}
                      >
                          {category}
                      </button>
                  ))}
              </div>
          </div>
        )}
    </div>
  );
};

export default SearchBar;