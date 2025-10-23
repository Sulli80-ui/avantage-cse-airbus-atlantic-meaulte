import React, { useEffect, useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { useGeolocation, calculateDistance } from '../hooks/useGeolocation';
import { Offer } from '../types';

interface NotificationManagerProps {
  offers: Offer[];
}

const NotificationManager: React.FC<NotificationManagerProps> = ({ offers }) => {
  const { 
    permission, 
    supported, 
    requestPermission, 
    sendProximityNotification,
    sendWelcomeNotification 
  } = useNotifications();
  
  const { position } = useGeolocation();
  const [showPrompt, setShowPrompt] = useState(false);
  const [notifiedOffers, setNotifiedOffers] = useState<Set<string>>(new Set());
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  // Afficher le prompt de demande de permission après 10 secondes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (supported && permission.prompt && !localStorage.getItem('notification-prompt-dismissed')) {
        setShowPrompt(true);
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [supported, permission]);

  // Envoyer une notification de bienvenue lors de la première activation
  useEffect(() => {
    if (permission.granted && !hasShownWelcome) {
      const welcomed = localStorage.getItem('notification-welcomed');
      if (!welcomed) {
        sendWelcomeNotification();
        localStorage.setItem('notification-welcomed', 'true');
        setHasShownWelcome(true);
      }
    }
  }, [permission.granted]);

  // Vérifier la proximité des offres
  useEffect(() => {
    if (!permission.granted || !position) return;

    const checkProximity = () => {
      offers.forEach(offer => {
        if (!offer.latitude || !offer.longitude) return;

        const distance = calculateDistance(
          position.latitude,
          position.longitude,
          offer.latitude,
          offer.longitude
        );

        // Notifier si à moins de 2 km et pas déjà notifié
        if (distance <= 2 && !notifiedOffers.has(offer.id)) {
          sendProximityNotification(offer.name, distance);
          setNotifiedOffers(prev => new Set(prev).add(offer.id));
          
          // Retirer de la liste après 30 minutes pour permettre une nouvelle notification
          setTimeout(() => {
            setNotifiedOffers(prev => {
              const newSet = new Set(prev);
              newSet.delete(offer.id);
              return newSet;
            });
          }, 30 * 60 * 1000); // 30 minutes
        }
      });
    };

    checkProximity();
    
    // Vérifier toutes les 2 minutes
    const interval = setInterval(checkProximity, 2 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [position, offers, permission.granted, notifiedOffers]);

  const handleEnableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) {
      setShowPrompt(false);
      sendWelcomeNotification();
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('notification-prompt-dismissed', 'true');
  };

  if (!supported || !showPrompt) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 md:right-4 md:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border-2 border-blue-500 p-6 z-50 animate-slide-up">
      <button
        onClick={handleDismiss}
        className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        aria-label="Fermer"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </div>

        <div className="flex-1">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-1">
            Activer les notifications
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Recevez des alertes quand vous êtes près d'un partenaire ou pour les nouvelles offres !
          </p>

          <div className="space-y-2">
            <button
              onClick={handleEnableNotifications}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 shadow-md"
            >
              🔔 Activer les notifications
            </button>

            <button
              onClick={handleDismiss}
              className="w-full text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              Plus tard
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          💡 Vous pourrez désactiver les notifications à tout moment dans les paramètres de votre navigateur.
        </p>
      </div>
    </div>
  );
};

export default NotificationManager;
