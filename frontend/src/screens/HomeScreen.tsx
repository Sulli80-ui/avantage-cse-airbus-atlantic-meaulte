import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import SearchBar from '../components/SearchBar';
import OfferCard from '../components/OfferCard';
import FlyerSlider from '../components/FlyerSlider';
import { useOffers } from '../hooks/useOffers';
import { useFlyers } from '../hooks/useFlyers';
import { useAuth } from '../context/AuthContext';
import { Offer, OfferCategory } from '../types';

type SortOrder = 'default' | 'newest' | 'alpha-asc' | 'alpha-desc';

export default function HomeScreen() {
  const { offers, loading, error, refreshOffers } = useOffers();
  const { flyers, loadingFlyers } = useFlyers();
  const { isAdmin } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OfferCategory | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshOffers();
    setRefreshing(false);
  };

  // Filter and sort offers
  const filteredOffers = React.useMemo(() => {
    let result = [...offers];

    // Filter by category
    if (selectedCategory) {
      result = result.filter(offer => offer.category === selectedCategory);
    }

    // Exclude ticketing from home
    result = result.filter(offer => offer.category !== OfferCategory.BILLETTERIE);

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        offer =>
          offer.name.toLowerCase().includes(term) ||
          offer.address.toLowerCase().includes(term) ||
          offer.promotion.toLowerCase().includes(term)
      );
    }

    // Sort
    switch (sortOrder) {
      case 'newest':
        result.sort((a, b) => 
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        break;
      case 'alpha-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'alpha-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }

    return result;
  }, [offers, searchTerm, selectedCategory, sortOrder]);

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#E11D48" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredOffers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <OfferCard offer={item} />}
        ListHeaderComponent={
          <View>
            <FlyerSlider flyers={flyers} loading={loadingFlyers} />
            <SearchBar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              showCategories={true}
            />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune offre trouvée</Text>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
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
  },
});