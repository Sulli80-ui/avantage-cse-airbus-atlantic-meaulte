import React, { useState } from 'react';

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  hasGeolocation: boolean;
}

export interface FilterState {
  maxDistance?: number;
  hasPromotion: boolean;
  sortBy: 'name' | 'distance' | 'category';
}

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ onFilterChange, hasGeolocation }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    maxDistance: undefined,
    hasPromotion: false,
    sortBy: 'name',
  });

  const handleFilterUpdate = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        Filtres avancés
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-80 z-50 border border-slate-200 dark:border-slate-700 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Filtres avancés</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            {hasGeolocation && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Distance maximale
                </label>
                <select
                  value={filters.maxDistance || ''}
                  onChange={(e) => handleFilterUpdate('maxDistance', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-rose-500 dark:bg-slate-700 dark:text-slate-100"
                >
                  <option value="">Toutes les distances</option>
                  <option value="5">Moins de 5 km</option>
                  <option value="10">Moins de 10 km</option>
                  <option value="20">Moins de 20 km</option>
                  <option value="50">Moins de 50 km</option>
                </select>
              </div>
            )}

            <div className="flex items-center">
              <input
                type="checkbox"
                id="hasPromotion"
                checked={filters.hasPromotion}
                onChange={(e) => handleFilterUpdate('hasPromotion', e.target.checked)}
                className="w-4 h-4 text-rose-600 border-slate-300 rounded focus:ring-rose-500"
              />
              <label htmlFor="hasPromotion" className="ml-2 text-sm text-slate-700 dark:text-slate-300">
                Uniquement les offres avec promotion
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Trier par
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterUpdate('sortBy', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-rose-500 dark:bg-slate-700 dark:text-slate-100"
              >
                <option value="name">Nom (A-Z)</option>
                <option value="category">Catégorie</option>
                {hasGeolocation && <option value="distance">Distance</option>}
              </select>
            </div>

            <button
              onClick={() => {
                const resetFilters: FilterState = {
                  maxDistance: undefined,
                  hasPromotion: false,
                  sortBy: 'name',
                };
                setFilters(resetFilters);
                onFilterChange(resetFilters);
              }}
              className="w-full px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              Réinitialiser les filtres
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;
