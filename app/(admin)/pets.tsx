import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Pet {
  id: number;
  name: string;
  type: string;
  breed: string | null;
  age: number | null;
  weight: number | null;
  description: string | null;
  owner_id: string;
  created_at: string;
}

interface PetWithOwner extends Pet {
  owner_email: string;
  owner_name: string;
}

export default function AdminPets() {
  const { appUser } = useAuth();
  const [pets, setPets] = useState<PetWithOwner[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAllPets = async () => {
    try {
      console.log(' Cargando TODAS las mascotas...');


      const { data: petsData, error: petsError } = await supabase
        .from('pets')
        .select('*')
        .order('created_at', { ascending: false });

      if (petsError) {
        console.log(' Error cargando mascotas:', petsError);
        Alert.alert('Error', petsError.message);
        return;
      }

      if (!petsData || petsData.length === 0) {
        setPets([]);
        setLoading(false);
        return;
      }


      const ownerIds = [...new Set(petsData.map(pet => pet.owner_id))];
      const { data: ownersData, error: ownersError } = await supabase
        .from('perfiles')
        .select('identificacion, correo_electronico, nombre')
        .in('identificacion', ownerIds);

      if (ownersError) {
        console.log(' Error cargando dueños:', ownersError);
        Alert.alert('Error', 'Error al cargar información de dueños');
        return;
      }


      const petsWithOwners: PetWithOwner[] = petsData.map(pet => {
        const owner = ownersData?.find(owner => owner.identificacion === pet.owner_id);
        return {
          ...pet,
          owner_email: owner?.correo_electronico || 'No disponible',
          owner_name: owner?.nombre || 'Usuario'
        };
      });

      console.log(' Mascotas cargadas:', petsWithOwners.length);
      setPets(petsWithOwners);
    } catch (err) {
      console.log(' Error general cargando mascotas:', err);
      Alert.alert('Error', 'Error al cargar mascotas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllPets();
  }, []);

  const handleDeletePet = async (petId: number, petName: string) => {
    console.log(' ELIMINANDO mascota:', petName, 'ID:', petId);
    
    const confirmar = window.confirm(`¿Estás seguro de que quieres eliminar a ${petName}?`);
    
    if (!confirmar) {
      console.log(' Eliminación cancelada por el usuario');
      return;
    }

    try {
      const { error } = await supabase
        .from('pets')
        .delete()
        .eq('id', petId);

      if (error) {
        console.log(' ERROR eliminando mascota:', error);
        Alert.alert('Error', 'No se pudo eliminar la mascota: ' + error.message);
      } else {
        console.log(' Mascota eliminada exitosamente');
        Alert.alert(' Éxito', `${petName} eliminado correctamente`);
        loadAllPets();
      }
    } catch (err) {
      console.log(' ERROR general:', err);
      Alert.alert('Error', 'Error inesperado al eliminar');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Cargando todas las mascotas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🐾 Todas las Mascotas</Text>
      <Text style={styles.subtitle}>
        {pets.length} mascota(s) en total - Vista de Administrador
      </Text>

      <ScrollView style={styles.list}>
        {pets.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No hay mascotas registradas en el sistema</Text>
          </View>
        ) : (
          pets.map((pet) => (
            <View key={pet.id} style={styles.petCard}>
              <View style={styles.petHeader}>
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{pet.name}</Text>
                  <Text style={styles.petType}>{pet.type}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeletePet(pet.id, pet.name)}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.ownerInfo}>
                <Text style={styles.ownerText}>👤 Dueño: {pet.owner_name}</Text>
                <Text style={styles.ownerEmail}>{pet.owner_email}</Text>
              </View>
              
              <View style={styles.petDetails}>
                {pet.breed && <Text style={styles.petDetail}>🐕 Raza: {pet.breed}</Text>}
                {pet.age && <Text style={styles.petDetail}>🎂 Edad: {pet.age} años</Text>}
                {pet.weight && <Text style={styles.petDetail}>⚖️ Peso: {pet.weight} kg</Text>}
                {pet.description && (
                  <Text style={styles.petDescription}>📝 {pet.description}</Text>
                )}
              </View>
              
              <Text style={styles.petDate}>
                Registrado: {new Date(pet.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    color: '#6b7280',
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    color: '#6b7280',
  },
  list: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
  petCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  petHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  petType: {
    fontSize: 14,
    color: '#6b7280',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    padding: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    fontSize: 16,
    color: 'white',
  },
  ownerInfo: {
    backgroundColor: '#f1f5f9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  ownerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  ownerEmail: {
    fontSize: 12,
    color: '#6b7280',
  },
  petDetails: {
    marginBottom: 10,
  },
  petDetail: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 4,
  },
  petDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 5,
    backgroundColor: '#fff3e0',
    padding: 8,
    borderRadius: 6,
  },
  petDate: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
  },
});