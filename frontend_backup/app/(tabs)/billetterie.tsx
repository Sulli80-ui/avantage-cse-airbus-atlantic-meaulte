import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TicketingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Billetterie - Bientôt disponible</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  text: {
    fontSize: 18,
    color: '#1E293B',
  },
});
