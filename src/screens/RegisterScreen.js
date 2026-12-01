import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/apiClient';

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!formData.nombre || !formData.matricula || !formData.email || !formData.password) {
      Alert.alert('Campos vacíos', 'Por favor llena todos los campos obligatorios.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Contraseñas distintas', 'Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/register', {
        nombre: formData.nombre.trim(),
        matricula: formData.matricula.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password
      });

      Alert.alert('¡Éxito!', 'Registro completado. Ahora puedes iniciar sesión.');
      navigation.navigate('Login');
    } catch (e) {
      const status = e.response?.status;
      const data = e.response?.data;
      const detalleCampo = data?.errors?.map((item) => item.mensaje).join('\n');

      if (status === 409 || /existe|registrad|duplicad/i.test(data?.message || '')) {
        Alert.alert('Usuario ya registrado', 'Este correo o matrícula ya está registrado.');
      } else {
        Alert.alert('Error al registrar', detalleCampo || data?.message || 'Error de conexión con el servidor.');
      }
      console.log('Error completo:', data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.title}>Crear cuenta</Text>
          <Text style={styles.subtitle}>Únete a nuestra comunidad universitaria de lectores.</Text>

          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ingresa tu nombre completo"
            placeholderTextColor="#A89F91"
            value={formData.nombre}
            onChangeText={(t) => setFormData({ ...formData, nombre: t })}
          />

          <Text style={styles.label}>Matrícula</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 23001234"
            placeholderTextColor="#A89F91"
            keyboardType="numeric"
            value={formData.matricula}
            onChangeText={(t) => setFormData({ ...formData, matricula: t })}
          />

          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="nombre@correo.com"
            placeholderTextColor="#A89F91"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(t) => setFormData({ ...formData, email: t })}
          />

          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Ingresa tu contraseña"
              placeholderTextColor="#A89F91"
              secureTextEntry={!showPassword}
              value={formData.password}
              onChangeText={(t) => setFormData({ ...formData, password: t })}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7A6B60" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirmar contraseña</Text>
          <View style={styles.passwordWrapper}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Repite tu contraseña"
              placeholderTextColor="#A89F91"
              secureTextEntry={!showConfirmPassword}
              value={formData.confirmPassword}
              onChangeText={(t) => setFormData({ ...formData, confirmPassword: t })}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
              <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#7A6B60" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Crear cuenta</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
            <Text style={styles.linkText}>
              ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F8F4EC', paddingHorizontal: 22, paddingTop: 56, paddingBottom: 32, justifyContent: 'center' },
  form: { backgroundColor: '#F8F4EC' },
  title: { fontSize: 25, fontWeight: 'bold', color: '#4A3B32', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 13.5, color: '#7A6B60', textAlign: 'center', marginBottom: 24, lineHeight: 19 },
  label: { fontSize: 13, color: '#4A3B32', marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 14,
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
    marginBottom: 14
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#333333' },
  eyeButton: { paddingHorizontal: 14 },
  button: {
    backgroundColor: '#6B4D3A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
    shadowColor: '#4A3B32',
    shadowOpacity: 0.16,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3
  },
  buttonText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: 'bold' },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { color: '#7A6B60', fontSize: 13.5 },
  linkBold: { fontWeight: 'bold', color: '#6B4D3A' }
}); 