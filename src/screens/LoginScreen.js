import React, { useState } from 'react';
import {
  View,
  Text, 
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      return Alert.alert('Campos vacíos', 'Por favor ingresa tu correo y contraseña.');
    }

    setLoading(true);
    try {
      await login(cleanEmail, cleanPassword);
    } catch (e) {
      const errorMsg = e.response?.data?.message || 'Error de conexión';
      Alert.alert('Error de credenciales', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.bannerWrapper}>
          <Image source={require('../images/login-banner.jpg')} style={styles.bannerImage} resizeMode="cover" />
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Bienvenido de nuevo</Text>
          <Text style={styles.subtitle}>Descubre nuevas historias y continúa aprendiendo.</Text>

          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="nombre@correo.com"
            placeholderTextColor="#A89F91"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Ingresa tu contraseña"
              placeholderTextColor="#A89F91"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7A6B60" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Iniciar sesión</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>
              ¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F8F4EC', paddingHorizontal: 22, paddingTop: 54, paddingBottom: 30 },
  bannerWrapper: {
    width: '100%',
    height: 175,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    backgroundColor: '#E0D8C8'
  },
  bannerImage: { width: '100%', height: '100%' },
  form: { backgroundColor: '#F8F4EC' },
  title: { fontSize: 25, fontWeight: 'bold', color: '#4A3B32', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 13.5, color: '#7A6B60', textAlign: 'center', marginBottom: 26, lineHeight: 19 },
  label: { fontSize: 13, color: '#4A3B32', marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 15,
    fontSize: 15,
    color: '#333333',
    borderWidth: 1,
    borderColor: '#E5DCCB'
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    marginBottom: 20
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#333333' },
  eyeButton: { paddingHorizontal: 14 },
  button: {
    backgroundColor: '#6B4D3A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
    shadowColor: '#4A3B32',
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3
  },
  buttonText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: 'bold' },
  link: { marginTop: 22, alignItems: 'center' },
  linkText: { color: '#7A6B60', fontSize: 13.5 },
  linkBold: { fontWeight: 'bold', color: '#6B4D3A' }
});