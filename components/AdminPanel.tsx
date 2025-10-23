import React, { useState } from 'react';
import OfferForm from './OfferForm';
import SimpleFlyerForm from './SimpleFlyerForm';
import { useOffers } from '../hooks/useOffers';
import { useFlyers } from '../hooks/useFlyers';
import { Offer, Flyer } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  isAdmin: boolean;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onClose, isAdmin }) => {
  const [activeTab, setActiveTab] = useState<'offers' | 'flyers'>('offers');
  const { offers, addOffer, updateOffer, deleteOffer, refreshOffers } = useOffers();
  const { flyers, deleteFlyers, refreshFlyers } = useFlyers();
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [showForm, setShowForm] = useState(false);

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Accès refusé</h2>
          <p className="text-gray-600 mb-6">Vous devez être connecté en tant qu'administrateur.</p>
          <button
            onClick={onClose}
            className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold hover:bg-rose-700 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  const handleDeleteOffer = async (offerId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      try {
        await deleteOffer(offerId);
        await refreshOffers();
      } catch (error) {
        alert('Erreur lors de la suppression de l\'offre');
      }
    }
  };

  const handleDeleteFlyer = async (flyerId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce flyer ?')) {
      try {
        await deleteFlyers([flyerId]);
        await refreshFlyers();
      } catch (error) {
        alert('Erreur lors de la suppression du flyer');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-6xl my-8">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Panneau d'Administration</h2>
              <p className="text-gray-600 mt-1">Gérez les offres et les flyers facilement</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mt-6">
            <button
              onClick={() => setActiveTab('offers')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'offers'
                  ? 'bg-rose-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Offres ({offers.length})
            </button>
            <button
              onClick={() => setActiveTab('flyers')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'flyers'
                  ? 'bg-rose-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Flyers ({flyers.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[600px] overflow-y-auto">
          {activeTab === 'offers' && (
            <div>
              {/* Add Offer Button */}
              {!showForm && (
                <button
                  onClick={() => {
                    setShowForm(true);
                    setEditingOffer(null);
                  }}
                  className="mb-6 w-full bg-rose-600 text-white py-4 rounded-lg font-semibold hover:bg-rose-700 transition flex items-center justify-center space-x-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Ajouter une nouvelle offre</span>
                </button>
              )}

              {/* Offer Form */}
              {showForm && (
                <div className="mb-6 bg-gray-50 p-6 rounded-lg border-2 border-rose-200">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">
                      {editingOffer ? 'Modifier l\'offre' : 'Nouvelle offre'}
                    </h3>
                    <button
                      onClick={() => {
                        setShowForm(false);
                        setEditingOffer(null);
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      Annuler
                    </button>
                  </div>
                  <OfferForm
                    initialData={editingOffer || undefined}
                    onSubmit={(offer) => {
                      // Wrapper async pour gérer la promesse
                      (async () => {
                        try {
                          if (editingOffer) {
                            // Mode modification
                            await updateOffer({ ...offer, id: editingOffer.id } as Offer);
                          } else {
                            // Mode ajout
                            await addOffer(offer);
                          }
                          setShowForm(false);
                          setEditingOffer(null);
                          await refreshOffers();
                        } catch (error) {
                          console.error('Error saving offer:', error);
                          alert('Erreur lors de la sauvegarde de l\'offre');
                        }
                      })();
                    }}
                    onCancel={() => {
                      setShowForm(false);
                      setEditingOffer(null);
                    }}
                  />
                </div>
              )}

              {/* Offers List */}
              <div className="space-y-4">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg">{offer.name}</h4>
                        <p className="text-sm text-rose-600 font-semibold mt-1">{offer.category}</p>
                        <p className="text-gray-600 text-sm mt-2">{offer.address}</p>
                        <div className="bg-rose-50 p-3 rounded-lg mt-3">
                          <p className="text-sm text-rose-900 font-semibold">{offer.promotion}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => {
                            setEditingOffer(offer);
                            setShowForm(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteOffer(offer.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Supprimer"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'flyers' && (
            <div>
              {/* Add Flyer Form */}
              <div className="mb-6 bg-gray-50 p-6 rounded-lg border-2 border-rose-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Ajouter un nouveau flyer</h3>
                <SimpleFlyerForm onComplete={() => refreshFlyers()} />
              </div>

              {/* Flyers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {flyers.map((flyer) => (
                  <div
                    key={flyer.id}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition"
                  >
                    <img
                      src={flyer.imageUrl}
                      alt={flyer.altText}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <p className="text-sm text-gray-600 mb-3">{flyer.altText}</p>
                      <button
                        onClick={() => handleDeleteFlyer(flyer.id)}
                        className="w-full bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default AdminPanel;
