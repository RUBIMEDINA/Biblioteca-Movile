import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { obtenerPortada } from '../utils/portadas';

export default function MisPrestamosScreen({ navigation }) {
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/loans/books');
        setPrestamos(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4D3A" />
      </View>
    );
  }

  const activos = prestamos.filter((p) => p.estatus === 'PRESTADO').length;
  const devueltos = prestamos.filter((p) => p.estatus === 'DEVUELTO').length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 10 }}>
          <Ionicons name="arrow-back" size={22} color="#4A3B32" />
        </TouchableOpacity>
        <Text style={styles.title}>Mis préstamos</Text>
        <Text style={styles.subtitle}>Consulta tus libros y fechas de devolución</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{activos}</Text>
            <Text style={styles.statLabel}>Prestados</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{devueltos}</Text>
            <Text style={styles.statLabel}>Devueltos</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Mis libros</Text>
      </View>

      <FlatList
        data={prestamos}
        keyExtractor={(p) => p.loanId.toString()}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>Aún no tienes préstamos.</Text>}
        renderItem={({ item }) => {
          const esPrestado = item.estatus === 'PRESTADO';
          return (
            <View style={styles.card}>
              <Image source={obtenerPortada(item.libro)} style={styles.thumb} resizeMode="cover" />
              <View style={{ flex: 1 }}>
                <Text style={styles.bookTitle} numberOfLines={1}>{item.libro}</Text>
                <Text style={styles.meta}>Usuario: {item.usuario}</Text>

                <View style={[styles.badge, esPrestado ? styles.badgePrestado : styles.badgeDevuelto]}>
                  <Text style={[styles.badgeText, esPrestado ? styles.textPrestado : styles.textDevuelto]}>
                    {item.estatus}
                  </Text>
                </View>

                {/* --- FECHA DE PRÉSTAMO CON ICONO --- */}
                {item.fechaPrestamo ? (
                  <View style={styles.dateRow}>
                    <Ionicons name="calendar-outline" size={13} color="#8C7A6B" style={{ marginRight: 4 }} />
                    <Text style={styles.dateText}>Préstamo: {item.fechaPrestamo}</Text>
                  </View>
                ) : null}

                {/* --- FECHA LÍMITE CON ICONO --- */}
                <View style={styles.dateRow}>
                  <Ionicons name="calendar-outline" size={13} color="#8C7A6B" style={{ marginRight: 4 }} />
                  <Text style={styles.dateText}>Límite: {item.fechaDevolucionEstimada}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bottomTab} onPress={() => navigation.goBack()}>
          <Ionicons name="book-outline" size={19} color="#D6C4B2" />
          <Text style={styles.bottomTabText}>Catálogo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomTab}>
          <Ionicons name="time" size={19} color="#FFFFFF" />
          <Text style={styles.bottomTabTextActive}>Préstamos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomTab} onPress={logout}>
          <Ionicons name="log-out-outline" size={19} color="#D6C4B2" />
          <Text style={styles.bottomTabText}>Salir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F4EC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F4EC' },
  header: { paddingHorizontal: 18, paddingTop: 48 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#3E2C23' },
  subtitle: { fontSize: 13, color: '#7A6B60', marginTop: 2, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  statCard: {
    flex: 1,
    backgroundColor: '#DFCEBA',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16
  },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#3E2C23' },
  statLabel: { fontSize: 13, color: '#5A4639', fontWeight: '600', marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#3E2C23', marginBottom: 10 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    marginBottom: 12,
    alignItems: 'center'
  },
  thumb: { width: 58, height: 84, borderRadius: 8, backgroundColor: '#E0D8C8' },
  bookTitle: { fontSize: 15, fontWeight: 'bold', color: '#3E2C23', marginBottom: 2 },
  meta: { fontSize: 12, color: '#7A6B60', marginBottom: 6 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 5
  },
  badgePrestado: { backgroundColor: '#FEF3C7' },
  badgeDevuelto: { backgroundColor: '#DCFCE7' },
  badgeText: { fontSize: 10.5, fontWeight: '700' },
  textPrestado: { color: '#B45309' },
  textDevuelto: { color: '#15803D' },
  
  /* --- NUEVOS ESTILOS PARA LA FILA DE LA FECHA --- */
  dateRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 2 
  },
  dateText: { fontSize: 11.5, color: '#8C7A6B' },

  empty: { textAlign: 'center', color: '#7A6B60', marginTop: 30 },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#4A3426',
    marginHorizontal: 16,
    marginBottom: 18,
    paddingVertical: 11,
    borderRadius: 18,
    justifyContent: 'space-around',
    shadowColor: '#2B1D14',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6
  },
  bottomTab: { alignItems: 'center', gap: 2, paddingHorizontal: 14 },
  bottomTabTextActive: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  bottomTabText: { color: '#D6C4B2', fontSize: 11 }
}); 