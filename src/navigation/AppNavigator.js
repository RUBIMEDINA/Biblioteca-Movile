import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import CatalogoScreen from '../screens/CatalogoScreen';
import SolicitarPrestamoScreen from '../screens/SolicitarPrestamoScreen';
import MisPrestamosScreen from '../screens/MisPrestamosScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { token, loading } = useAuth();
  if (loading) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F4EC' }}><ActivityIndicator size="large" color="#6B4D3A" /></View>;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {token == null ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Catalogo" component={CatalogoScreen} />
          <Stack.Screen name="SolicitarPrestamo" component={SolicitarPrestamoScreen} />
          <Stack.Screen name="MisPrestamos" component={MisPrestamosScreen} />
        </>
      )}
    </Stack.Navigator>
  );
} 