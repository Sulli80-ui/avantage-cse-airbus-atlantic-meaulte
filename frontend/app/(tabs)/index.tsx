import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { OfferCategory } from '../../src/types';

type SortOrder = 'default' | 'newest' | 'alpha-asc' | 'alpha-desc';

interface Offer {
  id: string;
  name: string;
  address: string;
  phone?: string;
  promotion: string;
  howTo: string;
  category: string;
  logoUrl?: string;
  createdAt?: string;
}

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Backend URL
  const backendUrl = 'https://aero-perks.preview.emergentagent.com';

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${backendUrl}/api/offers`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setOffers(data);
    } catch (err) {
      console.error('Error fetching offers:', err);
      setError('Impossible de charger les offres');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOffers();
    setRefreshing(false);
  };

  const renderOffer = ({ item }: { item: Offer }) => (
    <View style={styles.offerCard}>
      <Text style={styles.offerName}>{item.name}</Text>
      <Text style={styles.offerPromotion}>{item.promotion}</Text>
      <Text style={styles.offerAddress}>{item.address}</Text>
      {item.phone && <Text style={styles.offerPhone}>📞 {item.phone}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={offers}
        keyExtractor={(item) => item.id}
        renderItem={renderOffer}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Partenaires Locaux</Text>
            <Text style={styles.subtitle}>
              Découvrez toutes les offres et réductions ({offers.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {loading ? (
              <>
                <ActivityIndicator size="large" color="#E11D48" />
                <Text style={styles.emptyText}>Chargement des offres...</Text>
              </>
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              <Text style={styles.emptyText}>Aucune offre disponible</Text>
            )}
          </View>
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#E11D48"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  offerCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  offerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  offerPromotion: {
    fontSize: 14,
    color: '#E11D48',
    fontWeight: '600',
    marginBottom: 6,
  },
  offerAddress: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  offerPhone: {
    fontSize: 12,
    color: '#3B82F6',
  },
});
