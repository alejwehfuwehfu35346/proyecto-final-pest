import { useAuth } from '@/context/AuthContext';
import { useRatings } from '@/hooks/useRatings';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Appointment {
  id: number;
  pet_id: number;
  type: string;
  appointment_date: string;
  status: string;
  notes: string | null;
  created_at: string;
  pets: {
    name: string;
    type: string;
    owner_id: string;
  };
}

interface AppointmentWithOwner extends Appointment {
  owner_email: string;
  owner_name: string;
  rating?: number;
}


const RatingDisplay = ({ rating }: { rating: number }) => {
  return (
    <View style={styles.ratingDisplay}>
      <Text style={styles.ratingLabel}>⭐ Calificación del usuario:</Text>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text
            key={star}
            style={[
              styles.star,
              { color: star <= rating ? '#FFD700' : '#D1D5DB' }
            ]}
          >
            {star <= rating ? '★' : '☆'}
          </Text>
        ))}
      </View>
      <Text style={styles.ratingValue}>{rating}/5 estrellas</Text>
    </View>
  );
};

export default function AdminAppointments() {
  const { appUser } = useAuth();
  const [appointments, setAppointments] = useState<AppointmentWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');


  const { ratings, loading: ratingsLoading } = useRatings();

  const loadAllAppointments = async () => {
    try {
      console.log(' Cargando TODAS las citas...');

      let query = supabase
        .from('appointments')
        .select(`
          *,
          pets!inner (name, type, owner_id)
        `)
        .order('appointment_date', { ascending: true });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data: appointmentsData, error: appointmentsError } = await query;

      if (appointmentsError) {
        console.log(' Error cargando citas:', appointmentsError);
        Alert.alert('Error', appointmentsError.message);
        return;
      }

      if (!appointmentsData || appointmentsData.length === 0) {
        setAppointments([]);
        setLoading(false);
        return;
      }

      const ownerIds = [...new Set(appointmentsData.map(apt => apt.pets.owner_id))];
      const { data: ownersData, error: ownersError } = await supabase
        .from('perfiles')
        .select('identificacion, correo_electronico, nombre')
        .in('identificacion', ownerIds);

      if (ownersError) {
        console.log(' Error cargando dueños:', ownersError);
        Alert.alert('Error', 'Error al cargar información de dueños');
        return;
      }


      const appointmentsWithOwners: AppointmentWithOwner[] = appointmentsData.map(apt => {
        const owner = ownersData?.find(owner => owner.identificacion === apt.pets.owner_id);
        return {
          ...apt,
          owner_email: owner?.correo_electronico || 'No disponible',
          owner_name: owner?.nombre || 'Usuario',

          rating: ratings[apt.id] || 0
        };
      });

      console.log(' Citas cargadas:', appointmentsWithOwners.length);
      console.log(' Calificaciones encontradas:', ratings);
      setAppointments(appointmentsWithOwners);
    } catch (err) {
      console.log(' Error general cargando citas:', err);
      Alert.alert('Error', 'Error al cargar citas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAppointments();
  }, [filter, ratings]);

  const handleCancelAppointment = async (appointmentId: number, petName: string, appointmentType: string) => {
    console.log(' ELIMINANDO cita:', appointmentId, 'Mascota:', petName);
    
    const confirmar = window.confirm(`¿Estás seguro de que quieres ELIMINAR la cita de ${appointmentType} para ${petName}?`);
    
    if (!confirmar) {
      console.log(' Eliminación de cita cancelada por el usuario');
      return;
    }

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (error) {
        console.log(' ERROR eliminando cita:', error);
        Alert.alert('Error', 'No se pudo eliminar la cita: ' + error.message);
      } else {
        console.log(' Cita eliminada exitosamente');
        Alert.alert('Éxito', `Cita de ${appointmentType} para ${petName} eliminada correctamente`);
        loadAllAppointments();
      }
    } catch (err) {
      console.log(' ERROR general:', err);
      Alert.alert('Error', 'Error inesperado al eliminar cita');
    }
  };

  const updateAppointmentStatus = async (appointmentId: number, newStatus: string, petName: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: newStatus })
        .eq('id', appointmentId);

      if (error) {
        console.log(' ERROR actualizando estado:', error);
        Alert.alert('Error', 'No se pudo actualizar el estado: ' + error.message);
      } else {
        console.log(' Estado actualizado exitosamente');
        Alert.alert('Éxito', `Cita de ${petName} ${newStatus === 'confirmed' ? 'confirmada' : 'cancelada'}`);
        loadAllAppointments();
      }
    } catch (err) {
      console.log(' ERROR general:', err);
      Alert.alert('Error', 'Error inesperado al actualizar estado');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'veterinario': return '🏥';
      case 'paseo': return '🚶';
      case 'baño': return '🛁';
      case 'desparasitación': return '💊';
      default: return '📅';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };


  if (loading || ratingsLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>
          {ratingsLoading ? 'Cargando calificaciones...' : 'Cargando todas las citas...'}
        </Text>
      </View>
    );
  }


  const ratedAppointmentsCount = Object.values(ratings).filter(r => r > 0).length;
  const averageRating = ratedAppointmentsCount > 0 
    ? (Object.values(ratings).reduce((sum, rating) => sum + rating, 0) / ratedAppointmentsCount).toFixed(1)
    : '0.0';

  return (
    <View style={styles.container}>
      <Text style={styles.title}> Gestión de Citas</Text>
      <Text style={styles.subtitle}>Vista de Administrador</Text>

      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filtrar por estado:</Text>
        <View style={styles.filterButtons}>
          {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filter === status && styles.filterButtonActive
              ]}
              onPress={() => setFilter(status)}
            >
              <Text style={[
                styles.filterButtonText,
                filter === status && styles.filterButtonTextActive
              ]}>
                {status === 'all' ? 'Todas' : 
                 status === 'pending' ? 'Pendientes' :
                 status === 'confirmed' ? 'Confirmadas' : 'Canceladas'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.countText}>
          {appointments.length} cita(s) {filter !== 'all' ? getStatusText(filter).toLowerCase() : 'en total'}
        </Text>
        <Text style={styles.ratingsCount}>
          ⭐ {ratedAppointmentsCount} citas calificadas • Promedio: {averageRating}/5
        </Text>
      </View>

      <ScrollView style={styles.list}>
        {appointments.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {filter === 'all' 
                ? 'No hay citas en el sistema' 
                : `No hay citas ${getStatusText(filter).toLowerCase()}s`}
            </Text>
          </View>
        ) : (
          appointments.map((appointment) => (
            <View key={appointment.id} style={styles.appointmentCard}>

              <View style={styles.ownerInfo}>
                <Text style={styles.ownerText}>👤 Dueño: {appointment.owner_name}</Text>
                <Text style={styles.ownerEmail}>{appointment.owner_email}</Text>
              </View>

              <View style={styles.appointmentHeader}>
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{appointment.pets.name}</Text>
                  <Text style={styles.petType}>{appointment.pets.type}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
                </View>
              </View>

              <View style={styles.appointmentDetails}>
                <Text style={styles.type}>
                  {getTypeIcon(appointment.type)} {appointment.type.charAt(0).toUpperCase() + appointment.type.slice(1)}
                </Text>
                
                <Text style={styles.date}>
                  🗓️ {formatDate(appointment.appointment_date)}
                </Text>

                {appointment.notes && (
                  <Text style={styles.notes}>
                    📝 {appointment.notes}
                  </Text>
                )}
              </View>


              {appointment.rating && appointment.rating > 0 ? (
                <RatingDisplay rating={appointment.rating} />
              ) : appointment.status === 'confirmed' ? (
                <View style={styles.noRating}>
                  <Text style={styles.noRatingText}>
                    ⭐ El usuario aún no ha calificado este servicio
                  </Text>
                </View>
              ) : null}

              <View style={styles.actionButtons}>
                {appointment.status === 'pending' && (
                  <>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.confirmButton]}
                      onPress={() => updateAppointmentStatus(appointment.id, 'confirmed', appointment.pets.name)}
                    >
                      <Text style={styles.actionButtonText}> Confirmar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => updateAppointmentStatus(appointment.id, 'cancelled', appointment.pets.name)}
                    >
                      <Text style={styles.actionButtonText}> Cancelar</Text>
                    </TouchableOpacity>
                  </>
                )}
                
                {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleCancelAppointment(appointment.id, appointment.pets.name, appointment.type)}
                  >
                    <Text style={styles.actionButtonText}> Eliminar</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.createdDate}>
                Creado: {new Date(appointment.created_at).toLocaleDateString('es-ES')}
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
  filterContainer: {
    marginBottom: 15,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  filterButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  statsContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  countText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  ratingsCount: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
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
  appointmentCard: {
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
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  petType: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  appointmentDetails: {
    marginBottom: 10,
  },
  type: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 5,
  },
  date: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 5,
  },
  notes: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 5,
    backgroundColor: '#fff3e0',
    padding: 8,
    borderRadius: 6,
  },

  ratingDisplay: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  star: {
    fontSize: 20,
    marginRight: 4,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    textAlign: 'center',
  },
  noRating: {
    backgroundColor: '#E5E7EB',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  noRatingText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    marginBottom: 5,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 100,
  },
  confirmButton: {
    backgroundColor: '#10b981',
  },
  cancelButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  createdDate: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
  },
});