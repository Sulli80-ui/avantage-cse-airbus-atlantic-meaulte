import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider } from '../../src/context/AuthContext';
import { FavoritesProvider } from '../../src/context/FavoritesContext';

const THEME_COLOR = '#E11D48';

export default function TabsLayout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: THEME_COLOR,
            tabBarInactiveTintColor: '#94A3B8',
            tabBarStyle: {
              paddingBottom: 8,
              paddingTop: 8,
              height: 60,
              borderTopWidth: 1,
              borderTopColor: '#E2E8F0',
            },
            headerStyle: {
              backgroundColor: THEME_COLOR,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Accueil',
              headerTitle: 'CSE Airbus Atlantic',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="billetterie"
            options={{
              title: 'Billetterie',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'ticket' : 'ticket-outline'} size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="favoris"
            options={{
              title: 'Favoris',
              headerTitle: 'Mes Favoris',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'heart' : 'heart-outline'} size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="profil"
            options={{
              title: 'Profil',
              tabBarIcon: ({ color, size, focused }) => (
                <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </FavoritesProvider>
    </AuthProvider>
  );
}
