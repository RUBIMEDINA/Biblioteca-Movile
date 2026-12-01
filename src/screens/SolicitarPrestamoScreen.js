import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  Image,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { obtenerPortada } from '../utils/portadas';

const DIAS_MAX_PRESTAMO = 15;

const formatFechaLocal = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function SolicitarPrestamoScreen({ route, navigation }) {
  const { libro } = route.params;
  const { user } = useAuth();
  
  const [confirmando, setConfirmando] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Estados para el calendario
  const [fechaDate, setFechaDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0); // Normalizar para comparar bien
  
  const maxObj = new Date();
  maxObj.setDate(maxObj.getDate() + DIAS_MAX_PRESTAMO);

  const onChangeDate = (event, selectedDate) => {
    // En Android, el picker se cierra automáticamente
    setShowPicker(Platform.OS === 'ios'); 
    if (selectedDate) {
      setFechaDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    if (fechaDate < hoy) {
      return Alert.alert('Fecha inválida', 'No puedes seleccionar una fecha anterior a hoy.');
    }
    if (fechaDate > maxObj) {
      return Alert.alert('Fecha fuera de rango', `No puedes seleccionar una fecha después del ${formatFechaLocal(maxObj)}.`);
    }

    setLoading(true);
    try {
      const fechaLimpia = formatFechaLocal(fechaDate);
      await apiClient.post('/loans/books', {
        bookId: libro.id,
        userId: user.id,
        fechaDevolucionEstimada: fechaLimpia
      });
      Alert.alert('Éxito', 'Préstamo solicitado.');
      navigation.replace('MisPrestamos');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'No se pudo solicitar.');
    } finally {
      setLoading(false);
    }
  };

  if (!confirmando) {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.topActions}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={22} color="#4A3B32" />
            </TouchableOpacity>
            <Ionicons name="heart-outline" size={22} color="#4A3B32" />
          </View>

          <View style={styles.heroRow}>
            <Image source={obtenerPortada(libro.titulo)} style={styles.heroCover} resizeMode="cover" />
            <Text style={styles.heroDescription}>
              {libro.descripcion ||
                `${libro.titulo}, escrito por ${libro.autor}, forma parte del catálogo universitario disponible para préstamo en LIBRIS.`}
            </Text>
          </View>

          <Text style={styles.bookTitle}>{libro.titulo}</Text>
          <Text style={styles.bookAuthor}>{libro.autor}</Text>
          <Text style={styles.bookIsbn}>ISBN {libro.isbn || 'N/A'}</Text>

          <View style={styles.badgeAvailable}>
            <Text style={styles.badgeAvailableText}>Disponible · {libro.stockDisponible} ejemplares</Text>
          </View>

          <View style={styles.specsCard}>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>ISBN</Text>
              <Text style={styles.specValue}>{libro.isbn || 'N/A'}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Categoría</Text>
              <Text style={styles.specValue}>{libro.categoria || 'General'}</Text>
            </View>
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Stock total</Text>
              <Text style={styles.specValue}>{libro.stockTotal ?? libro.stockDisponible} ejemplares</Text>
            </View>
            <View style={[styles.specRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.specLabel}>Disponibles</Text>
              <Text style={[styles.specValue, { color: '#15803D' }]}>{libro.stockDisponible} ejemplares</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={() => setConfirmando(true)}>
            <Text style={styles.buttonText}>Solicitar préstamo</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topActions}>
          <TouchableOpacity onPress={() => setConfirmando(false)} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color="#4A3B32" />
          </TouchableOpacity>
        </View>

        <Text style={styles.confirmTitle}>Confirma tu préstamo</Text>
        <Text style={styles.confirmSubtitle}>Revisa los datos del libro antes de confirmar.</Text>

        <View style={styles.summaryCard}>
          <Image source={obtenerPortada(libro.titulo)} style={styles.summaryCover} resizeMode="cover" />
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryTitle}>{libro.titulo}</Text>
            <Text style={styles.summaryAuthor}>{libro.autor}</Text>
            <Text style={styles.summaryIsbn}>ISBN {libro.isbn || 'N/A'}</Text>
            <View style={[styles.badgeAvailable, { marginTop: 6, marginBottom: 0 }]}>
              <Text style={styles.badgeAvailableText}>Disponible</Text>
            </View>
          </View>
        </View>

        <Text style={styles.label}>Fecha de devolución estimada</Text>
        
        {/* BOTÓN QUE ABRE EL CALENDARIO */}
        <TouchableOpacity style={styles.dateInputWrapper} onPress={() => setShowPicker(true)}>
          <Text style={{ flex: 1, paddingVertical: 13, fontSize: 14.5, color: '#333' }}>
            {fechaDate.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
          <Ionicons name="calendar-outline" size={20} color="#7A6B60" />
        </TouchableOpacity>

        {/* EL CALENDARIO NATIVO */}
        {showPicker && (
          <DateTimePicker
            value={fechaDate}
            mode="date"
            display="default"
            minimumDate={hoy}
            maximumDate={maxObj}
            onChange={onChangeDate}
          />
        )}

        <View style={styles.importantBox}>
          <Text style={styles.importantTitle}>Importante</Text>
          <Text style={styles.importantText}>
            Recuerda devolver el libro antes de la fecha límite establecida (máximo {DIAS_MAX_PRESTAMO} días).
          </Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirmar préstamo</Text>}
        </TouchableOpacity>

        <Text style={styles.helperText}>Verifica tu información antes de confirmar.</Text>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.link}>
          <Text style={styles.linkText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F4EC' },
  container: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 48, paddingBottom: 32 },
  topActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  iconBtn: { padding: 4 },
  heroRow: { flexDirection: 'row', gap: 14, marginBottom: 18, alignItems: 'flex-start' },
  heroCover: { width: 132, height: 188, borderRadius: 10, backgroundColor: '#E0D8C8' },
  heroDescription: { flex: 1, fontSize: 12.5, color: '#6E5E53', lineHeight: 19 },
  bookTitle: { fontSize: 22, fontWeight: 'bold', color: '#3E2C23' },
  bookAuthor: { fontSize: 14, color: '#7A6B60', marginTop: 2 },
  bookIsbn: { fontSize: 12, color: '#9C8A7B', marginTop: 2, marginBottom: 8 },
  badgeAvailable: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 16
  },
  badgeAvailableText: { color: '#15803D', fontSize: 11.5, fontWeight: '700' },
  specsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    paddingHorizontal: 14,
    marginBottom: 22
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EAE0'
  },
  specLabel: { fontSize: 13, color: '#8C7A6B' },
  specValue: { fontSize: 13, fontWeight: '700', color: '#3E2C23' },
  confirmTitle: { fontSize: 23, fontWeight: 'bold', color: '#3E2C23', marginBottom: 4 },
  confirmSubtitle: { fontSize: 13, color: '#7A6B60', marginBottom: 18 },
  summaryCard: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    marginBottom: 20,
    alignItems: 'center'
  },
  summaryCover: { width: 88, height: 126, borderRadius: 8, backgroundColor: '#E0D8C8' },
  summaryTitle: { fontSize: 16, fontWeight: 'bold', color: '#3E2C23' },
  summaryAuthor: { fontSize: 13, color: '#7A6B60', marginTop: 2 },
  summaryIsbn: { fontSize: 11.5, color: '#9C8A7B', marginTop: 2 },
  label: { fontSize: 13, color: '#4A3B32', fontWeight: '600', marginBottom: 6 },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    paddingHorizontal: 14,
    marginBottom: 16
  },
  importantBox: {
    backgroundColor: '#DFCDBA',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20
  },
  importantTitle: { fontSize: 13.5, fontWeight: 'bold', color: '#3E2C23', marginBottom: 3 },
  importantText: { fontSize: 12.5, color: '#5A4639', lineHeight: 18 },
  button: {
    backgroundColor: '#6B4D3A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center'
  },
  buttonText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: 'bold' },
  helperText: { textAlign: 'center', fontSize: 11.5, color: '#9C8A7B', marginTop: 10 },
  link: { marginTop: 14, alignItems: 'center' },
  linkText: { color: '#7A6B60', fontSize: 14 }
}); 