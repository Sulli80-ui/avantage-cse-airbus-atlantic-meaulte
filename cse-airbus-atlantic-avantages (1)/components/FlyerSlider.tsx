import React, { useState } from 'react';
import { Flyer } from '../types';

interface FlyerModalProps {
  imageUrl: string;
  altText: string;
  onClose: () => void;
}

const FlyerModal: React.FC<FlyerModalProps> = ({ imageUrl, altText, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button onClick={onClose} className="absolute top-4 right-4 text-white text-3xl z-10" aria-label="Fermer la vue agrandie">&times;</button>
      <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
        <img src={imageUrl} alt={altText} className="max-w-full max-h-[90vh] object-contain rounded-lg" />
      </div>
    </div>
  );
};

interface FlyerSliderProps {
  flyers: Flyer[];
  isAdmin: boolean;
  onDeleteSelected: (flyerIds: string[]) => void;
  onAdd: () => void;
}

const FlyerSlider: React.FC<FlyerSliderProps> = ({ flyers, isAdmin, onDeleteSelected, onAdd }) => {
  const [selectedFlyer, setSelectedFlyer] = useState<Flyer | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedFlyerIds, setSelectedFlyerIds] = useState<string[]>([]);

  const handleToggleFlyerSelection = (flyerId: string) => {
    setSelectedFlyerIds(prev =>
      prev.includes(flyerId)
        ? prev.filter(id => id !== flyerId)
        : [...prev, flyerId]
    );
  };

  const handleDeleteClick = () => {
    if (selectedFlyerIds.length > 0) {
      onDeleteSelected(selectedFlyerIds);
      setSelectedFlyerIds([]);
      setIsSelectionMode(false);
    }
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedFlyerIds([]);
  };

  const handleFlyerClick = (flyer: Flyer) => {
    if (isAdmin && isSelectionMode) {
      handleToggleFlyerSelection(flyer.id);
    } else {
      setSelectedFlyer(flyer);
    }
  };

  if (flyers.length === 0 && !isAdmin) {
    return null;
  }

  return (
    <>
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Actualités</h2>
            {isAdmin && !isSelectionMode && (
                <button 
                    onClick={() => setIsSelectionMode(true)}
                    className="px-4 py-2 text-sm font-semibold bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                    Gérer les flyers
                </button>
            )}
             {isAdmin && isSelectionMode && (
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={handleDeleteClick}
                        disabled={selectedFlyerIds.length === 0}
                        className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-300 dark:disabled:bg-red-800 disabled:cursor-not-allowed"
                    >
                        Supprimer ({selectedFlyerIds.length})
                    </button>
                    <button 
                        onClick={handleExitSelectionMode}
                        className="px-4 py-2 text-sm font-semibold bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                    >
                        Terminer
                    </button>
                </div>
            )}
        </div>
        <div className="relative">
          <div className="flex space-x-4 overflow-x-auto pb-2 hide-scrollbar">
            {flyers.map(flyer => {
                const isSelected = isSelectionMode && selectedFlyerIds.includes(flyer.id);
                return (
                  <div 
                    key={flyer.id} 
                    className={`relative flex-shrink-0 w-[283px] h-[400px] bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden group transition-all duration-200 ${isSelectionMode ? 'cursor-pointer' : 'cursor-pointer'}`}
                    onClick={() => handleFlyerClick(flyer)}
                  >
                    <div className={`absolute inset-0 transition-all duration-200 rounded-lg ${isSelected ? 'ring-4 ring-rose-500 ring-inset z-10' : ''}`}></div>
                    {isSelected && (
                         <div className="absolute top-2 right-2 bg-rose-500 text-white rounded-full h-6 w-6 flex items-center justify-center z-20 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                         </div>
                    )}
                    <img src={flyer.imageUrl} alt={flyer.altText} className="w-full h-full object-cover" />
                  </div>
                )
            })}
            {isAdmin && (
              <div className="flex-shrink-0 w-[283px] h-[400px]">
                <button
                  onClick={onAdd}
                  className="w-full h-full bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:border-slate-600 dark:hover:bg-slate-700"
                >
                  <div className="text-center text-slate-500 dark:text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <p className="mt-2 font-semibold">Ajouter un flyer</p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {selectedFlyer && !isSelectionMode && <FlyerModal imageUrl={selectedFlyer.imageUrl} altText={selectedFlyer.altText} onClose={() => setSelectedFlyer(null)} />}
    </>
  );
};

export default FlyerSlider;