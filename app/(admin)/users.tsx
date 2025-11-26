import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

interface User {
  identificacion: string;
  correo_electronico: string;
  nombre: string;
  role: string;
  creado_en: string;
}

export default function AdminUsers() {
  const { appUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (appUser) {
      fetchUsers();
    }
  }, [appUser]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('perfiles')
        .select('*')
        .order('creado_en', { ascending: false });

      if (error) {
        console.error('Error cargando usuarios:', error);
        return;
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error en fetchUsers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!appUser) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Cargando usuarios...</Text>
      </View>
    );
  }

  const renderUserItem = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.userMainRow}>
        <View style={styles.userBasicInfo}>
          <Text style={styles.userName} numberOfLines={1} ellipsizeMode="tail">
            {item.nombre}
          </Text>
          <Text style={[styles.userRole, { color: item.role === 'admin' ? '#ef4444' : '#3b82f6' }]}>
            {item.role || 'user'}
          </Text>
        </View>
      </View>

      <View style={styles.userDetails}>
        <Text style={styles.userEmail} numberOfLines={1} ellipsizeMode="tail">
          {item.correo_electronico}
        </Text>
        <Text style={styles.userDate}>
          Registrado: {new Date(item.creado_en).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👥 Gestión de Usuarios</Text>
      <Text style={styles.subtitle}>
        {users.length} usuario(s) en total
      </Text>

      {users.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No hay usuarios registrados</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.identificacion}
          showsVerticalScrollIndicator={false}
          style={styles.list}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#6b7280',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6b7280',
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
  list: {
    flex: 1,
    width: '100%',
  },
  listContent: {
    paddingBottom: 20,
  },
  userCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  userMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userBasicInfo: {
    flex: 1,
  },
  userDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  userDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  userRole: {
    fontSize: 14,
    fontWeight: '600',
  },
});