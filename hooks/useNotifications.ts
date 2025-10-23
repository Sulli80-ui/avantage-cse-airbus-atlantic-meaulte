import { useState, useEffect } from 'react';

export interface NotificationPermission {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
}

export const useNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>({
    granted: false,
    denied: false,
    prompt: true,
  });
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    // Vérifier si les notifications sont supportées
    if ('Notification' in window) {
      setSupported(true);
      updatePermissionState();
    }
  }, []);

  const updatePermissionState = () => {
    if (!('Notification' in window)) return;

    const perm = Notification.permission;
    setPermission({
      granted: perm === 'granted',
      denied: perm === 'denied',
      prompt: perm === 'default',
    });
  };

  const requestPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      console.log('Les notifications ne sont pas supportées');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    try {
      const perm = await Notification.requestPermission();
      updatePermissionState();
      return perm === 'granted';
    } catch (error) {
      console.error('Erreur lors de la demande de permission:', error);
      return false;
    }
  };

  const sendNotification = (title: string, options?: NotificationOptions) => {
    if (!supported || !permission.granted) {
      console.log('Notifications non autorisées');
      return null;
    }

    try {
      const notification = new Notification(title, {
        icon: '/cse-logo.svg',
        badge: '/cse-logo.svg',
        ...options,
      });

      // Auto-fermer après 10 secondes
      setTimeout(() => {
        notification.close();
      }, 10000);

      return notification;
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      return null;
    }
  };

  const sendOfferNotification = (offerName: string, promotion: string) => {
    return sendNotification('🎁 Nouvelle offre disponible !', {
      body: `${offerName}\n${promotion}`,
      tag: 'new-offer',
      requireInteraction: false,
    });
  };

  const sendProximityNotification = (offerName: string, distance: number) => {
    return sendNotification('📍 Partenaire à proximité !', {
      body: `${offerName} est à seulement ${distance.toFixed(1)} km de vous`,
      tag: 'proximity',
      requireInteraction: false,
    });
  };

  const sendWelcomeNotification = () => {
    return sendNotification('👋 Bienvenue sur CSE Airbus Atlantic !', {
      body: 'Vous recevrez des notifications pour les nouvelles offres et quand vous êtes près d\'un partenaire.',
      tag: 'welcome',
      requireInteraction: false,
    });
  };

  return {
    permission,
    supported,
    requestPermission,
    sendNotification,
    sendOfferNotification,
    sendProximityNotification,
    sendWelcomeNotification,
  };
};
