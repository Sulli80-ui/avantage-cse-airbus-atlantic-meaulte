import React, { useState, useMemo, useCallback } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import OfferCard from './components/OfferCard';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import OfferForm from './components/OfferForm';
import ScrollToTopButton from './components/ScrollToTopButton';
import MapEmbed from './components/MapEmbed';
import Footer from './components/Footer';
import ContactDrawer from './components/ContactDrawer';
import FlyerSlider from './components/FlyerSlider';
import FlyerUploadModal from './components/FlyerUploadModal';
import Toast from './components/Toast';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import OfferShareModal from './components/OfferShareModal';
import NotificationManager from './components/NotificationManager';
import GeolocationStatus from './components/GeolocationStatus';
import RequestOfferForm from './components/RequestOfferForm';
import ToastContainer from './components/ToastContainer';
import SkeletonLoader from './components/SkeletonLoader';
import ViewModeToggle from './components/ViewModeToggle';
import { ToastProvider } from './contexts/ToastContext';
import { useOffers } from './hooks/useOffers';
import { useFlyers } from './hooks/useFlyers';
import { useFavorites } from './hooks/useFavorites';
import { useTheme } from './hooks/useTheme';
import { useGeolocation, calculateDistance } from './hooks/useGeolocation';
import { useNotifications } from './hooks/useNotifications';
import { useViewMode } from './hooks/useViewMode';
import { Offer, OfferCategory } from './types';
// REMOVED: Admin credentials import - authentication is now handled securely through backend API

type SortOrder = 'default' | 'newest' | 'alpha-asc' | 'alpha-desc' | 'distance';

const App: React.FC = () => {
  const { offers, loading: offersLoading, addOffer, updateOffer, deleteOffer } = useOffers();
  const { flyers, loading: flyersLoading, addFlyer, deleteFlyers } = useFlyers();
  const { favorites, toggleFavorite } = useFavorites();
  const [theme, toggleTheme] = useTheme();
  const { position, error: geoError, loading: geoLoading, permission, requestLocation, clearCache } = useGeolocation();
  const { sendOfferNotification, sendNotification } = useNotifications();
  const { viewMode, toggleViewMode } = useViewMode();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OfferCategory | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [isContactDrawerOpen, setIsContactDrawerOpen] = useState(false);
  const [activeView, setActiveView] = useState<'all' | 'ticketing'>('all');
  const [showFlyerForm, setShowFlyerForm] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [showFavorites, setShowFavorites] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [shareOffer, setShareOffer] = useState<Offer | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFlyerFormSubmit = async (imageUrl: string, altText: string) => {
    try {
      await addFlyer({ imageUrl, altText });
      setShowFlyerForm(false);
      showToast("Flyer ajouté avec succès !");
    } catch (error) {
      showToast("Erreur lors de l'ajout du flyer");
    }
  };

  const handleFlyersDelete = async (flyerIds: string[]) => {
    const confirmationMessage = flyerIds.length > 1
        ? `Êtes-vous sûr de vouloir supprimer ces ${flyerIds.length} flyers ?`
        : "Êtes-vous sûr de vouloir supprimer ce flyer ?";
    if (window.confirm(confirmationMessage)) {
        try {
            await deleteFlyers(flyerIds);
            showToast(flyerIds.length > 1 ? `${flyerIds.length} flyers supprimés.` : "Flyer supprimé.");
        } catch (error) {
            showToast("Erreur lors de la suppression des flyers");
        }
    }
  };

  const handleAddNewFlyer = useCallback(() => { setShowFlyerForm(true); }, []);

  const handleLogin = async (password: string, username: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      if (response.ok) {
        handleLoginSuccess();
      } else {
        setLoginError('Identifiant ou mot de passe incorrect.');
      }
    } catch (error) {
      setLoginError('Erreur de connexion au serveur.');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setIsFormVisible(false);
    setEditingOffer(null);
  };
  
  const handleEdit = (offer: Offer) => {
      setEditingOffer(offer);
      setIsFormVisible(true);
      setShowAdminPanel(false); // Fermer le panneau Admin pour afficher le formulaire
      showToast("📝 Modification de l'offre - Formulaire ouvert en haut de la page");
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
  };
  
  const handleDelete = (offerId: string) => {
      if (window.confirm("Êtes-vous sûr de vouloir supprimer cette offre ?")) {
          deleteOffer(offerId);
          showToast("Offre supprimée.");
      }
  };
  
  const handleFormSubmit = (offerData: Omit<Offer, 'id' | 'createdAt'> | Offer) => {
      if ('id' in offerData) {
          updateOffer(offerData);
          showToast("Offre modifiée avec succès !");
      } else {
          addOffer(offerData);
          showToast("Offre ajoutée avec succès !");
          // Envoyer notification pour nouvelle offre
          sendOfferNotification(offerData.name, offerData.promotion);
      }
      setIsFormVisible(false);
      setEditingOffer(null);
  };

  const handleAddNew = () => {
    setEditingOffer(null);
    setIsFormVisible(true);
    setShowAdminPanel(false); // Fermer le panneau Admin pour afficher le formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabClick = (view: 'all' | 'ticketing') => {
    setActiveView(view);
    setSelectedCategory(null);
    setSearchTerm('');
    setShowFavorites(false);
  };

  const filteredOffers = useMemo(() => {
    let tempOffers = [...offers];

    // 1. Filter by active view (ticketing or all partners which now includes ticketing)
    if (activeView === 'ticketing') {
      tempOffers = tempOffers.filter(offer => offer.category === OfferCategory.BILLETTERIE);
    } else {
      // For 'all' view, we can either show all or everything BUT ticketing if we want them separate
      // Current implementation shows everything including ticketing in the 'all' search
    }
    
    // 2. Filter by selected category (only in 'all' view)
    if (activeView === 'all' && selectedCategory) {
        tempOffers = tempOffers.filter(offer => offer.category === selectedCategory);
    }

    // 3. Filter by search term
    if (searchTerm) {
        const lowercasedTerm = searchTerm.toLowerCase();
        const searchPool = activeView === 'all' 
            ? offers // Search all offers if on the main tab
            : offers.filter(offer => offer.category === OfferCategory.BILLETTERIE);

        tempOffers = searchPool.filter(offer =>
            offer.name.toLowerCase().includes(lowercasedTerm) ||
            offer.address.toLowerCase().includes(lowercasedTerm) ||
            offer.promotion.toLowerCase().includes(lowercasedTerm) ||
            offer.category.toLowerCase().includes(lowercasedTerm)
        );

        if (activeView === 'all' && selectedCategory) {
            tempOffers = tempOffers.filter(offer => offer.category === selectedCategory);
        }
    }
    
    // 4. Filter by favorites
    if (showFavorites) {
        tempOffers = tempOffers.filter(offer => favorites.includes(offer.id));
    }

    // 5. Sort the results
    switch (sortOrder) {
        case 'newest':
            tempOffers.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
            break;
        case 'alpha-asc':
            tempOffers.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'alpha-desc':
            tempOffers.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'distance':
            // Sort by distance from user's position
            if (position) {
                tempOffers.sort((a, b) => {
                    const distanceA = (a.latitude && a.longitude) 
                        ? calculateDistance(position.latitude, position.longitude, a.latitude, a.longitude)
                        : Infinity;
                    const distanceB = (b.latitude && b.longitude)
                        ? calculateDistance(position.latitude, position.longitude, b.latitude, b.longitude)
                        : Infinity;
                    return distanceA - distanceB;
                });
            }
            break;
        default:
            // Default sort order (can be left as is or defined)
            break;
    }

    return tempOffers;
  }, [offers, searchTerm, selectedCategory, activeView, sortOrder, showFavorites, favorites, position]);

  const handleAdminClick = () => {
    if (isAdmin) {
      setShowAdminPanel(true);
    } else {
      setShowLogin(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setShowLogin(false);
    setShowAdminPanel(false); // Ne pas ouvrir automatiquement le panneau Admin
    setLoginError(null);
    showToast("✅ Connecté en tant qu'administrateur ! Vous pouvez maintenant modifier les offres.");
  };

  return (
    <ToastProvider>
      <div className="bg-slate-50 min-h-screen font-sans text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <ToastContainer />
        <Header 
          onAdminClick={handleAdminClick} 
          isAdmin={isAdmin} 
          onLogout={handleLogout}
          onContactClick={() => setIsContactDrawerOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
        />
        
        <main className="container mx-auto px-4 py-6 sm:py-8">
          <Toast message={toastMessage} />
          {showLogin && <AdminLogin onLogin={handleLogin} onClose={() => setShowLogin(false)} error={loginError} />}
          {showAdminPanel && <AdminPanel onClose={() => setShowAdminPanel(false)} isAdmin={isAdmin} />}
          {isContactDrawerOpen && <ContactDrawer isOpen={isContactDrawerOpen} onClose={() => setIsContactDrawerOpen(false)} />}
          {showRequestForm && <RequestOfferForm isOpen={showRequestForm} onClose={() => setShowRequestForm(false)} />}
          
          {isFormVisible && <OfferForm onSubmit={handleFormSubmit} onCancel={() => { setIsFormVisible(false); setEditingOffer(null); }} initialData={editingOffer} />}
          {showFlyerForm && <FlyerUploadModal onSubmit={handleFlyerFormSubmit} onClose={() => setShowFlyerForm(false)} />}
        
        <FlyerSlider flyers={flyers} isAdmin={isAdmin} onDeleteSelected={handleFlyersDelete} onAdd={handleAddNewFlyer} />

        <MapEmbed 
          isVisible={isMapVisible} 
          onToggle={() => setIsMapVisible(!isMapVisible)} 
          offers={offers}
          userPosition={position}
        />
        
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
          <button 
            onClick={() => handleTabClick('all')}
            className={`px-4 py-2 text-lg font-semibold transition-colors duration-200 ${activeView === 'all' ? 'border-b-2 border-rose-600 text-rose-600' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            Partenaires Locaux
          </button>
          <button 
            onClick={() => handleTabClick('ticketing')}
            className={`px-4 py-2 text-lg font-semibold transition-colors duration-200 ${activeView === 'ticketing' ? 'border-b-2 border-rose-600 text-rose-600' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
          >
            Billetterie
          </button>
        </div>

        <SearchBar 
            searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm} 
            selectedCategory={selectedCategory} 
            setSelectedCategory={setSelectedCategory}
            showCategories={activeView === 'all'}
            sortOrder={sortOrder}
            setSortOrder={(order) => setSortOrder(order as SortOrder)}
            showFavorites={showFavorites}
            setShowFavorites={setShowFavorites}
            hasGeolocation={!!position}
            onRequestLocation={requestLocation}
        />

        <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
          <button
            onClick={() => setShowRequestForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <span>💡</span>
            <span>Proposer une offre</span>
          </button>
          <div className="flex items-center gap-3">
            <ViewModeToggle viewMode={viewMode} onToggle={toggleViewMode} />
          </div>
        </div>

        {/* Temporairement désactivé
        <GeolocationStatus
          position={position}
          error={geoError}
          loading={geoLoading}
          permission={permission}
          onRequestLocation={requestLocation}
          onClearCache={clearCache}
        />
        */}

        {isAdmin && !isFormVisible && (
          <div className="mb-6 text-center">
            <button
              onClick={handleAddNew}
              className="bg-rose-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-opacity-75 transition duration-200"
            >
              {activeView === 'ticketing' ? 'Ajouter une offre Billetterie' : 'Ajouter une nouvelle offre'}
            </button>
          </div>
        )}

        {offersLoading ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            <SkeletonLoader type="card" count={6} />
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filteredOffers.map(offer => {
              const distance = (position && offer.latitude && offer.longitude)
                ? calculateDistance(position.latitude, position.longitude, offer.latitude, offer.longitude)
                : null;
              
              return (
                <OfferCard 
                  key={offer.id} 
                  offer={offer}
                  isAdmin={isAdmin}
                  isFavorite={favorites.includes(offer.id)}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleFavorite={toggleFavorite}
                  onShare={(offer) => setShareOffer(offer)}
                  distance={distance}
                  viewMode={viewMode}
                  userPosition={position}
                />
              );
            })}
          </div>
        )}
        
        {shareOffer && (
          <OfferShareModal 
            offer={shareOffer}
            isOpen={!!shareOffer}
            onClose={() => setShareOffer(null)}
          />
        )}
        
        {filteredOffers.length === 0 && (
            <div className="text-center py-10 col-span-full">
                <p className="text-slate-500 dark:text-slate-400 text-lg">Aucune offre ne correspond à votre recherche.</p>
            </div>
        )}
      </main>
      
      <Footer />
      <ScrollToTopButton />
      <PWAInstallPrompt />
      <NotificationManager offers={offers} />
    </div>
    </ToastProvider>
  );
};

export default App;