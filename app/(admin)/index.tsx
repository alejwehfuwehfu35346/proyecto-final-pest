import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AdminDashboard() {
  const { appUser } = useAuth();
  const router = useRouter();
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPets, setTotalPets] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchTotalUsers = async () => {
    try {
      const { count, error } = await supabase
        .from('perfiles')
        .select('*', { count: 'exact', head: true })
        .neq('role', 'admin');

      if (error) {
        console.error('Error contando usuarios:', error);
        return;
      }

      setTotalUsers(count || 0);
    } catch (error) {
      console.error('Error en fetchTotalUsers:', error);
    }
  };

  const fetchTotalPets = async () => {
    try {
      const { count, error } = await supabase
        .from('pets')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error('Error contando mascotas:', error);
        return;
      }

      setTotalPets(count || 0);
    } catch (error) {
      console.error('Error en fetchTotalPets:', error);
    }
  };

  const fetchTotalAppointments = async () => {
    try {
      const { count, error } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error('Error contando citas:', error);
        return;
      }

      setTotalAppointments(count || 0);
    } catch (error) {
      console.error('Error en fetchTotalAppointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        fetchTotalUsers(), 
        fetchTotalPets(), 
        fetchTotalAppointments()
      ]);
    };
    loadData();
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header con bienvenida */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👑</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.welcome}>Bienvenido de vuelta</Text>
          <Text style={styles.adminName}>{appUser?.name || 'Administrador'}</Text>
        </View>
      </View>

      <Text style={styles.title}>Panel de Control</Text>
      <Text style={styles.subtitle}>Resumen general del sistema</Text>

      {/* Estadísticas en tarjetas modernas */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.usersCard]}>
          <View style={styles.statIcon}>
            <Text style={styles.statIconText}>👥</Text>
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>
              {loading ? '...' : totalUsers}
            </Text>
            <Text style={styles.statLabel}>Usuarios</Text>
            <Text style={styles.statSubtitle}>Clientes registrados</Text>
          </View>
        </View>

        <View style={[styles.statCard, styles.petsCard]}>
          <View style={styles.statIcon}>
            <Text style={styles.statIconText}>🐾</Text>
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>
              {loading ? '...' : totalPets}
            </Text>
            <Text style={styles.statLabel}>Mascotas</Text>
            <Text style={styles.statSubtitle}>Animales registrados</Text>
          </View>
        </View>

        <View style={[styles.statCard, styles.appointmentsCard]}>
          <View style={styles.statIcon}>
            <Text style={styles.statIconText}>📅</Text>
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>
              {loading ? '...' : totalAppointments}
            </Text>
            <Text style={styles.statLabel}>Citas</Text>
            <Text style={styles.statSubtitle}>Total agendadas</Text>
          </View>
        </View>
      </View>

      {/* Módulos de gestión */}
      <Text style={styles.sectionTitle}>Módulos de Gestión</Text>
      
      <View style={styles.modulesGrid}>
        <TouchableOpacity 
          style={[styles.moduleCard, styles.usersModule]}
          onPress={() => router.push('/(admin)/users')}
        >
          <View style={styles.moduleIcon}>
            <Text style={styles.moduleIconText}>👥</Text>
          </View>
          <View style={styles.moduleContent}>
            <Text style={styles.moduleTitle}>Gestión de Usuarios</Text>
            <Text style={styles.moduleDescription}>
              Administrar clientes y permisos
            </Text>
          </View>
          <View style={styles.moduleArrow}>
            <Text style={styles.arrowText}>›</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.moduleCard, styles.petsModule]}
          onPress={() => router.push('/(admin)/pets')}
        >
          <View style={styles.moduleIcon}>
            <Text style={styles.moduleIconText}>🐕</Text>
          </View>
          <View style={styles.moduleContent}>
            <Text style={styles.moduleTitle}>Gestión de Mascotas</Text>
            <Text style={styles.moduleDescription}>
              Ver todas las mascotas registradas
            </Text>
          </View>
          <View style={styles.moduleArrow}>
            <Text style={styles.arrowText}>›</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.moduleCard, styles.appointmentsModule]}
          onPress={() => router.push('/(admin)/appointments')}
        >
          <View style={styles.moduleIcon}>
            <Text style={styles.moduleIconText}>📋</Text>
          </View>
          <View style={styles.moduleContent}>
            <Text style={styles.moduleTitle}>Gestión de Citas</Text>
            <Text style={styles.moduleDescription}>
              Administrar agenda y reservas
            </Text>
          </View>
          <View style={styles.moduleArrow}>
            <Text style={styles.arrowText}>›</Text>
          </View>
        </TouchableOpacity>


        <TouchableOpacity 
          style={[styles.moduleCard, styles.salesModule]}
onPress={() => (router as any).push('/(admin)/sales')}
        >
          <View style={styles.moduleIcon}>
            <Text style={styles.moduleIconText}>💰</Text>
          </View>
          <View style={styles.moduleContent}>
            <Text style={styles.moduleTitle}>Reportes de Ventas</Text>
            <Text style={styles.moduleDescription}>
              Ver estadísticas y ventas de la tienda
            </Text>
          </View>
          <View style={styles.moduleArrow}>
            <Text style={styles.arrowText}>›</Text>
          </View>
        </TouchableOpacity>
      </View>


      <View style={styles.systemInfo}>
        <Text style={styles.systemTitle}>Estado del Sistema</Text>
        <View style={styles.statusItems}>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.statusOnline]} />
            <Text style={styles.statusText}>Sistema operativo</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.statusActive]} />
            <Text style={styles.statusText}>Base de datos conectada</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.statusReady]} />
            <Text style={styles.statusText}>Panel listo</Text>
          </View>
          <View style={styles.statusItem}>
            <View style={[styles.statusDot, styles.statusSales]} />
            <Text style={styles.statusText}>Módulo de ventas activo</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 30,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 24,
  },
  headerText: {
    flex: 1,
  },
  welcome: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  adminName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  usersCard: {
    borderTopWidth: 4,
    borderTopColor: '#3b82f6',
  },
  petsCard: {
    borderTopWidth: 4,
    borderTopColor: '#10b981',
  },
  appointmentsCard: {
    borderTopWidth: 4,
    borderTopColor: '#f59e0b',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIconText: {
    fontSize: 20,
  },
  statContent: {
    flex: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  modulesGrid: {
    marginBottom: 40,
  },
  moduleCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  usersModule: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  petsModule: {
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  appointmentsModule: {
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  salesModule: {
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6', 
  },
  moduleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  moduleIconText: {
    fontSize: 20,
  },
  moduleContent: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  moduleDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  moduleArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 18,
    color: '#9ca3af',
    fontWeight: 'bold',
  },
  systemInfo: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  systemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  statusItems: {
    gap: 12,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  statusOnline: {
    backgroundColor: '#10b981',
  },
  statusActive: {
    backgroundColor: '#3b82f6',
  },
  statusReady: {
    backgroundColor: '#f59e0b',
  },
  statusSales: {
    backgroundColor: '#8b5cf6', 
  },
  statusText: {
    fontSize: 14,
    color: '#6b7280',
  },
});