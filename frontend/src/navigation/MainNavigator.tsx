import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';

// Screens
import HomeScreen from '../screens/HomeScreen';
import TicketingScreen from '../screens/TicketingScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Context
import { AuthProvider } from '../context/AuthContext';
import { FavoritesProvider } from '../context/FavoritesContext';

const Tab = createBottomTabNavigator();

const THEME_COLOR = '#E11D48'; // Rose-600 (Airbus red/pink)

export default function MainNavigator() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <NavigationContainer independent={true}>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName: keyof typeof Ionicons.glyphMap = 'home';

                if (route.name === 'Accueil') {
                  iconName = focused ? 'home' : 'home-outline';
                } else if (route.name === 'Billetterie') {
                  iconName = focused ? 'ticket' : 'ticket-outline';
                } else if (route.name === 'Favoris') {
                  iconName = focused ? 'heart' : 'heart-outline';
                } else if (route.name === 'Profil') {
                  iconName = focused ? 'person' : 'person-outline';
                }

                return <Ionicons name={iconName} size={size} color={color} />;
              },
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
            })}
          >
            <Tab.Screen 
              name="Accueil" 
              component={HomeScreen}
              options={{
                headerTitle: 'CSE Airbus Atlantic',
              }}
            />
            <Tab.Screen 
              name="Billetterie" 
              component={TicketingScreen}
              options={{
                headerTitle: 'Billetterie',
              }}
            />
            <Tab.Screen 
              name="Favoris" 
              component={FavoritesScreen}
              options={{
                headerTitle: 'Mes Favoris',
              }}
            />
            <Tab.Screen 
              name="Profil" 
              component={ProfileScreen}
              options={{
                headerTitle: 'Profil',
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </FavoritesProvider>
    </AuthProvider>
  );
}