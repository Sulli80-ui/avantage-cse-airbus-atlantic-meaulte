import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import AdminLogin from '../components/AdminLogin';

export default function ProfileScreen() {
  const { isAdmin, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  const handleContact = () => {
    Alert.alert(
      'Contact CSE',
      'Comment souhaitez-vous nous contacter ?',
      [
        {
          text: 'Email',
          onPress: () => Linking.openURL('mailto:cse@airbus-atlantic.com'),
        },
        {
          text: 'Téléphone',
          onPress: () => Linking.openURL('tel:+33322123456'),
        },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const handleMap = () => {
    const address = 'Place Jean Moulin, 80300 Méaulte, France';
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={60} color="#E11D48" />
        </View>
        <Text style={styles.headerTitle}>CSE Airbus Atlantic</Text>
        <Text style={styles.headerSubtitle}>Méaulte</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Administration</Text>
        {!isAdmin ? (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setShowLogin(true)}
          >
            <Ionicons name="log-in-outline" size={24} color="#64748B" />
            <Text style={styles.menuText}>Connexion Admin</Text>
            <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.menuItem}
            onPress={logout}
          >
            <Ionicons name="log-out-outline" size={24} color="#E11D48" />
            <Text style={[styles.menuText, { color: '#E11D48' }]}>
              Déconnexion
            </Text>
            <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={handleContact}>
          <Ionicons name="mail-outline" size={24} color="#64748B" />
          <Text style={styles.menuText}>Nous contacter</Text>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={handleMap}>
          <Ionicons name="location-outline" size={24} color="#64748B" />
          <Text style={styles.menuText}>Localisation</Text>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <View style={styles.menuItem}>
          <Ionicons name="information-circle-outline" size={24} color="#64748B" />
          <Text style={styles.menuText}>À propos</Text>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
        <Text style={styles.footerText}>CSE Airbus Atlantic Méaulte</Text>
      </View>

      <Modal
        visible={showLogin}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLogin(false)}
      >
        <AdminLogin onClose={() => setShowLogin(false)} />
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  section: {
    marginTop: 24,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    marginLeft: 16,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 4,
  },
});