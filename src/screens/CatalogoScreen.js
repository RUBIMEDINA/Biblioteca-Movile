import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { obtenerPortada } from '../utils/portadas';

const normalizar = (texto = '') =>
  texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function CatalogoScreen({ navigation }) {
  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
  const { logout } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/books');
        setLibros(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Deduplica categorías ignorando mayúsculas/minúsculas y acentos (ej. Software y software)
  const categoriasMap = new Map();
  libros.forEach((l) => {
    const raw = (l.categoria || '').trim();
    if (!raw) return;
    const key = normalizar(raw);
    if (!categoriasMap.has(key)) {
      const label = raw.charAt(0).toUpperCase() + raw.slice(1);
      categoriasMap.set(key, { key, label });
    }
  });
  const categorias = [{ key: 'todas', label: 'Todas' }, ...Array.from(categoriasMap.values())];

  const query = normalizar(search);
  const librosFiltrados = libros.filter((libro) => {
    const matchSearch =
      !query ||
      normalizar(libro.titulo).includes(query) ||
      normalizar(libro.autor).includes(query) ||
      normalizar(libro.categoria).includes(query) ||
      normalizar(libro.isbn).includes(query);

    const matchCat =
      categoriaSeleccionada === 'todas' ||
      normalizar(libro.categoria) === categoriaSeleccionada;

    return matchSearch && matchCat;
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4D3A" />
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const disponible = item.stockDisponible > 0;
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => disponible && navigation.navigate('SolicitarPrestamo', { libro: item })}
        disabled={!disponible}
      >
        <View style={styles.coverContainer}>
          <Image source={obtenerPortada(item.titulo)} style={styles.coverImage} resizeMode="cover" />
        </View>

        <View style={styles.info}>
          <Text style={styles.bookTitle} numberOfLines={1}>{item.titulo}</Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>{item.autor}</Text>
          <Text style={styles.bookCategory} numberOfLines={1}>{item.categoria || 'General'}</Text>

          <View style={[styles.badge, disponible ? styles.badgeAvailable : styles.badgeUnavailable]}>
            <Text style={[styles.badgeText, disponible ? styles.badgeTextAvailable : styles.badgeTextUnavailable]}>
              {disponible ? `Disponible · ${item.stockDisponible}` : 'No disponible'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.eyebrow}>Biblioteca universitaria</Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <TouchableOpacity onPress={() => navigation.navigate('MisPrestamos')}>
              <Ionicons name="list-outline" size={22} color="#6B4D3A" />
            </TouchableOpacity>
            <TouchableOpacity onPress={logout}>
              <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.headerTitle}>¡Hola, estudiante!</Text>
        <Text style={styles.headerSubtitle}>¿Qué historia descubrirás hoy?</Text>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#A89F91" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por título o autor..."
            placeholderTextColor="#A89F91"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#A89F91" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
          keyboardShouldPersistTaps="handled"
        >
          {categorias.map((cat) => {
            const active = categoriaSeleccionada === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
                onPress={() => setCategoriaSeleccionada(cat.key)}
              >
                <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={librosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.emptyText}>No se encontraron libros con esa búsqueda.</Text>
        }
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setSearch('');
            setCategoriaSeleccionada('todas');
          }}
        >
          <Ionicons name="book" size={19} color="#FFFFFF" />
          <Text style={styles.bottomTabTextActive}>Catálogo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bottomTab} onPress={() => navigation.navigate('MisPrestamos')}>
          <Ionicons name="time-outline" size={19} color="#D6C4B2" />
          <Text style={styles.bottomTabText}>Préstamos</Text>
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
  header: { paddingHorizontal: 18, paddingTop: 48, paddingBottom: 6 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  eyebrow: { fontSize: 12, fontWeight: '600', color: '#9C7B5E' },
  headerTitle: { fontSize: 23, fontWeight: 'bold', color: '#4A3B32' },
  headerSubtitle: { fontSize: 13, color: '#7A6B60', marginTop: 2 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5DCCB',
    marginTop: 14
  },
  searchInput: { flex: 1, paddingVertical: 11, marginLeft: 8, marginRight: 6, fontSize: 14, color: '#333333' },
  categoriesRow: { paddingVertical: 12, gap: 8 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#EADFD0',
    marginRight: 8
  },
  categoryChipActive: { backgroundColor: '#6B4D3A' },
  categoryChipText: { fontSize: 12.5, fontWeight: '600', color: '#6B4D3A' },
  categoryChipTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 18, paddingBottom: 16, paddingTop: 4 },
  emptyText: { textAlign: 'center', color: '#7A6B60', marginTop: 32, fontSize: 14 },
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAE1D3'
  },
  coverContainer: {
    width: '100%',
    height: 170,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#E8DFD1',
    marginBottom: 8
  },
  coverImage: { width: '100%', height: '100%' },
  info: { flex: 1 },
  bookTitle: { fontSize: 14, fontWeight: 'bold', color: '#3E2C23' },
  bookAuthor: { fontSize: 11.5, color: '#7A6B60', marginTop: 2 },
  bookCategory: { fontSize: 11, color: '#9C8A7B', marginBottom: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeAvailable: { backgroundColor: '#DCFCE7' },
  badgeUnavailable: { backgroundColor: '#FEE2E2' },
  badgeText: { fontSize: 10.5, fontWeight: '700' },
  badgeTextAvailable: { color: '#15803D' },
  badgeTextUnavailable: { color: '#B91C1C' },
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