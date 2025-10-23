import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';

import SearchBar from '../components/SearchBar';
import OfferCard from '../components/OfferCard';
import { useOffers } from '../hooks/useOffers';
import { OfferCategory } from '../types';

type SortOrder = 'default' | 'newest' | 'alpha-asc' | 'alpha-desc';

export default function TicketingScreen() {
  const { offers, loading, refreshOffers } = useOffers();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshOffers();
    setRefreshing(false);
  };

  // Filter ticketing offers only
  const ticketingOffers = React.useMemo(() => {
    let result = offers.filter(offer => offer.category === OfferCategory.BILLETTERIE);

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
  }, [offers, searchTerm, sortOrder]);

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
        data={ticketingOffers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <OfferCard offer={item} />}
        ListHeaderComponent={
          <SearchBar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedCategory={null}
            setSelectedCategory={() => {}}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            showCategories={false}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune offre de billetterie trouvée</Text>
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