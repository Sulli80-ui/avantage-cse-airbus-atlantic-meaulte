import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Offer } from '../types';
import { useFavorites } from '../context/FavoritesContext';

interface OfferCardProps {
  offer: Offer;
}

export default function OfferCard({ offer }: OfferCardProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const favorite = isFavorite(offer.id);

  const handleCall = () => {
    if (offer.phone) {
      Linking.openURL(`tel:${offer.phone}`);
    }
  };

  const handleLocation = () => {
    const query = encodeURIComponent(offer.address);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          {offer.logoUrl ? (
            <Image
              source={{ uri: offer.logoUrl }}
              style={styles.logo}
              resizeMode="contain"
            />
          ) : (
            <Ionicons name="business" size={32} color="#E11D48" />
          )}
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={2}>
            {offer.name}
          </Text>
          <Text style={styles.category}>{offer.category}</Text>
        </View>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleFavorite(offer.id)}
        >
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={24}
            color={favorite ? '#E11D48' : '#94A3B8'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Ionicons name="location-outline" size={16} color="#64748B" />
          <Text style={styles.address} numberOfLines={2}>
            {offer.address}
          </Text>
        </View>

        <View style={styles.promotionBox}>
          <Ionicons name="pricetag" size={16} color="#E11D48" />
          <Text style={styles.promotion}>{offer.promotion}</Text>
        </View>

        <View style={styles.howToBox}>
          <Text style={styles.howToLabel}>Comment en bénéficier :</Text>
          <Text style={styles.howTo}>{offer.howTo}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {offer.phone && (
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.actionText}>Appeler</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonSecondary]}
          onPress={handleLocation}
        >
          <Ionicons name="location" size={20} color="#E11D48" />
          <Text style={[styles.actionText, styles.actionTextSecondary]}>
            Localiser
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    color: '#E11D48',
    fontWeight: '600',
  },
  favoriteButton: {
    padding: 4,
  },
  content: {
    marginBottom: 12,
  },
  section: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  address: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
    flex: 1,
  },
  promotionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  promotion: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E11D48',
    marginLeft: 8,
    flex: 1,
  },
  howToBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
  },
  howToLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  howTo: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E11D48',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonSecondary: {
    backgroundColor: '#FEE2E2',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  actionTextSecondary: {
    color: '#E11D48',
  },
});
