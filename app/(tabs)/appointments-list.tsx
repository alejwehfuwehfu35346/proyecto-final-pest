import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRatings } from '@/hooks/useRatings'; // ✅ IMPORTACIÓN CORRECTA
import { supabase } from '@/lib/supabase';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
  };
}

export default function AppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  
  // ✅ HOOK COMPARTIDO CORRECTO
  const { saveRating, getRating } = useRatings();

  // Función para calificar una cita
  const handleRateAppointment = async (appointmentId: number, rating: number) => {
    const success = await saveRating(appointmentId, rating);
    if (success) {
      Alert.alert('¡Gracias!', `Calificaste con ${rating} estrellas`);
    } else {
      Alert.alert('Error', 'No se pudo guardar la calificación');
    }
  };

  // Componente de estrellas para calificar
  const StarRating = ({ 
    appointmentId, 
    currentRating, 
    onRate 
  }: { 
    appointmentId: number; 
    currentRating: number; 
    onRate: (id: number, rating: number) => void;
  }) => {
    return (
      <View style={styles.ratingSection}>
        <Text style={[styles.ratingLabel, { color: textColorMedium }]}>Calificar servicio:</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => onRate(appointmentId, star)}
            >
              <Text style={[
                styles.star,
                { color: star <= currentRating ? '#FFD700' : '#D1D5DB' }
              ]}>
                {star <= currentRating ? '★' : '☆'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {currentRating > 0 && (
          <Text style={[styles.ratingText, { color: textColorGray }]}>
            {currentRating}/5 estrellas
          </Text>
        )}
      </View>
    );
  };

  const loadAppointments = async () => {
    try {
      if (!user) {
        Alert.alert('Error', 'No hay usuario identificado');
        setLoading(false);
        return;
      }

      console.log('🔍 Cargando citas para usuario:', user.id);

      const { data: userPets, error: petsError } = await supabase
        .from('pets')
        .select('id')
        .eq('owner_id', user.id);

      if (petsError) {
        console.log(' Error cargando mascotas:', petsError);
        Alert.alert('Error', 'No se pudieron cargar las mascotas del usuario');
        setLoading(false);
        return;
      }

      const petIds = userPets?.map(pet => pet.id) || [];
      console.log(' IDs de mascotas del usuario:', petIds);

      if (petIds.length === 0) {
        setAppointments([]);
        setLoading(false);
        return;
      }

      let query = supabase
        .from('appointments')
        .select(`
          *,
          pets!inner (name, type)
        `)
        .in('pet_id', petIds)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) {
        console.log(' Error cargando citas:', error);
        Alert.alert('Error', 'No se pudieron cargar las citas: ' + error.message);
      } else {
        console.log(' Citas cargadas exitosamente:', data);
        setAppointments(data || []);
      }
    } catch (err) {
      console.log(' Error general:', err);
      Alert.alert('Error', 'Error inesperado al cargar citas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [filter, user]);

  const getAppointmentDayAndTime = (notes: string | null) => {
    if (!notes) return { day: 'No especificado', time: 'No especificado' };
    
    try {
      const appointmentInfo = JSON.parse(notes);
      if (appointmentInfo.dia && appointmentInfo.hora) {
        return {
          day: appointmentInfo.dia,
          time: appointmentInfo.hora
        };
      }
    } catch (error) {
      console.log('No se pudo parsear como JSON, buscando en texto:', notes);
    }
    
    const dayMatch = notes.match(/Día:\s*([^|]+)/);
    const timeMatch = notes.match(/Hora:\s*([^\n]+)/);
    
    if (dayMatch && timeMatch) {
      return {
        day: dayMatch[1].trim(),
        time: timeMatch[1].trim()
      };
    }
    
    return { day: 'No especificado', time: 'No especificado' };
  };

  const handleCancelAppointment = async (appointmentId: number, petName: string, appointmentType: string) => {
    console.log(' SOLICITANDO ELIMINAR CITA:', appointmentId, 'Mascota:', petName);
    
    const confirmar = window.confirm(`¿Estás seguro de que quieres ELIMINAR la cita de ${appointmentType} para ${petName}?`);
    
    if (!confirmar) {
      console.log(' Eliminación de cita cancelada por el usuario');
      return;
    }

    console.log(' Usuario confirmó eliminar cita');
    
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId);

      if (error) {
        console.log(' ERROR eliminando cita:', error);
        alert('Error: No se pudo eliminar la cita - ' + error.message);
      } else {
        console.log(' Cita eliminada exitosamente');
        alert(` Cita de ${appointmentType} para ${petName} eliminada correctamente`);
        
        setAppointments(prevAppointments => 
          prevAppointments.filter(appointment => appointment.id !== appointmentId)
        );
      }
    } catch (err) {
      console.log(' ERROR general:', err);
      alert('Error inesperado al eliminar cita');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return ' Confirmada';
      case 'pending': return ' Pendiente';
      case 'cancelled': return ' Cancelada';
      default: return status;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'veterinario': return '🏥';
      case 'paseo': return '🚶';
      case 'baño': return '🛁';
      default: return '📅';
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const [hours, minutes] = timeString.split(':').map(Number);
      const period = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`;
    } catch (error) {
      return timeString;
    }
  };

  const getServiceInfo = (type: string) => {
    switch (type) {
      case 'paseo':
        return {
          icon: '🚶',
          schedule: 'Lunes, Miércoles, Viernes - 8:00 AM',
          color: '#4ECDC4'
        };
      case 'veterinario':
        return {
          icon: '🏥',
          schedule: 'Lunes a Viernes - 8:00 AM a 4:00 PM',
          color: '#45B7D1'
        };
      case 'baño':
        return {
          icon: '🛁',
          schedule: 'Lunes, Miércoles, Viernes - 1:00 PM a 4:00 PM',
          color: '#96CEB4'
        };
      default:
        return {
          icon: '📅',
          schedule: 'Horario personalizado',
          color: '#6366F1'
        };
    }
  };

  const dynamicStyles = {
    container: {
      ...styles.container,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    header: {
      ...styles.header,
      backgroundColor: isDark ? colors.primary : '#6366F1',
      shadowColor: isDark ? colors.primary : '#6366F1',
    },
    scrollContainer: {
      ...styles.scrollContainer,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    loadingContainer: {
      ...styles.loadingContainer,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    filterButton: {
      ...styles.filterButton,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#E5E7EB'
    },
    counterContainer: {
      ...styles.counterContainer,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    listContainer: {
      ...styles.listContainer,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    emptyState: {
      ...styles.emptyState,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#F3F4F6'
    },
    appointmentCard: {
      ...styles.appointmentCard,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#F3F4F6'
    },
    serviceInfo: {
      ...styles.serviceInfo,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    notesContainer: {
      ...styles.notesContainer,
      backgroundColor: isDark ? '#374151' : '#FEFCE8',
      borderLeftColor: isDark ? '#F59E0B' : '#F59E0B'
    },
    pawIcon: {
      ...styles.pawIcon,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)'
    },
    ratingSection: {
      ...styles.ratingSection,
      backgroundColor: isDark ? colors.card : '#F8FAFC'
    }
  };

  const textColor = isDark ? colors.text : undefined;
  const textColorDark = isDark ? colors.text : '#1F2937';
  const textColorGray = isDark ? colors.text : '#6B7280';
  const textColorMedium = isDark ? colors.text : '#374151';
  
  const headerTextColor = isDark ? colors.text : 'white';
  const headerSubtitleColor = isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.9)';

  if (loading) {
    return (
      <View style={dynamicStyles.container}>
        <View style={dynamicStyles.header}>
          <View style={styles.headerContent}>
            <View style={styles.logoContainer}>
              <View style={dynamicStyles.pawIcon}>
                <Text style={styles.pawText}>🐾</Text>
              </View>
              <Text style={[styles.title, { color: headerTextColor }]}>Mis Citas</Text>
            </View>
          </View>
        </View>
        <View style={dynamicStyles.loadingContainer}>
          <Text style={[styles.loadingText, { color: textColorGray }]}>🔄 Cargando citas...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={dynamicStyles.container}>
      <View style={dynamicStyles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={dynamicStyles.pawIcon}>
              <Text style={styles.pawText}>🐾</Text>
            </View>
            <Text style={[styles.title, { color: headerTextColor }]}>Mis Citas</Text>
          </View>
          <Text style={[styles.subtitle, { color: headerSubtitleColor }]}>Gestiona los cuidados de tus mascotas</Text>
        </View>
      </View>

      <ScrollView style={dynamicStyles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.filterContainer}>
          <Text style={[styles.filterLabel, { color: textColorMedium }]}>Filtrar por estado:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterButtons}>
            {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  dynamicStyles.filterButton,
                  filter === status && styles.filterButtonActive
                ]}
                onPress={() => setFilter(status)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filter === status && styles.filterButtonTextActive,
                  { color: isDark ? colors.text : '#6B7280' }
                ]}>
                  {status === 'all' ? 'Todas' : 
                   status === 'pending' ? 'Pendientes' :
                   status === 'confirmed' ? 'Confirmadas' : 'Canceladas'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={dynamicStyles.counterContainer}>
          <Text style={[styles.counterText, { color: textColorGray }]}>
            {appointments.length} {appointments.length === 1 ? 'cita' : 'citas'} 
            {filter !== 'all' ? ` ${getStatusText(filter).toLowerCase()}` : ''}
          </Text>
        </View>

        <View style={dynamicStyles.listContainer}>
          {appointments.length === 0 ? (
            <View style={dynamicStyles.emptyState}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyIconText}>📅</Text>
              </View>
              <Text style={[styles.emptyTitle, { color: textColorDark }]}>
                {filter === 'all' 
                  ? 'No tienes citas agendadas' 
                  : `No hay citas ${getStatusText(filter).toLowerCase()}s`}
              </Text>
              <Text style={[styles.emptyText, { color: textColorGray }]}>
                {filter === 'all' 
                  ? 'Comienza agendando tu primera cita para el cuidado de tu mascota'
                  : 'No se encontraron citas con este estado'}
              </Text>
              <Link href="/add-appointment" asChild>
                <TouchableOpacity style={styles.addButton}>
                  <Text style={styles.addButtonText}>➕ Agendar Primera Cita</Text>
                </TouchableOpacity>
              </Link>
            </View>
          ) : (
            appointments.map((appointment) => {
              const serviceInfo = getServiceInfo(appointment.type);
              const appointmentInfo = getAppointmentDayAndTime(appointment.notes);
              // ✅ OBTENER CALIFICACIÓN DESDE EL HOOK COMPARTIDO
              const currentRating = getRating(appointment.id);
              
              return (
                <View key={appointment.id} style={dynamicStyles.appointmentCard}>
                  <View style={styles.appointmentHeader}>
                    <View style={styles.petInfo}>
                      <Text style={[styles.petName, { color: textColorDark }]}>{appointment.pets.name}</Text>
                      <Text style={[styles.petType, { color: textColorGray }]}>{appointment.pets.type}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
                      <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
                    </View>
                  </View>

                  <View style={[dynamicStyles.serviceInfo, { borderLeftColor: serviceInfo.color }]}>
                    <Text style={styles.serviceIcon}>{serviceInfo.icon}</Text>
                    <View style={styles.serviceDetails}>
                      <Text style={[styles.serviceType, { color: textColorDark }]}>
                        {appointment.type.charAt(0).toUpperCase() + appointment.type.slice(1)}
                      </Text>
                      <Text style={[styles.serviceSchedule, { color: textColorGray }]}>{serviceInfo.schedule}</Text>
                    </View>
                  </View>

                  <View style={styles.appointmentDetails}>
                    <Text style={[styles.dateLabel, { color: textColorMedium }]}>🗓️ Cita programada:</Text>
                    <Text style={[styles.dateText, { color: textColorDark }]}>
                      {appointmentInfo.day !== 'No especificado' && appointmentInfo.time !== 'No especificado' 
                        ? `${appointmentInfo.day} a las ${formatTime(appointmentInfo.time)}`
                        : 'Información no disponible'
                      }
                    </Text>

                    {appointment.notes && 
                     !appointment.notes.includes('"dia"') && 
                     !appointment.notes.includes('Día:') && (
                      <View style={dynamicStyles.notesContainer}>
                        <Text style={styles.notesLabel}>📝 Notas:</Text>
                        <Text style={styles.notesText}>{appointment.notes}</Text>
                      </View>
                    )}
                  </View>

                  {/* ✅ SECCIÓN DE CALIFICACIÓN - SOLO para citas confirmadas */}
                  {appointment.status === 'confirmed' && (
                    <View style={dynamicStyles.ratingSection}>
                      <StarRating
                        appointmentId={appointment.id}
                        currentRating={currentRating}
                        onRate={handleRateAppointment}
                      />
                    </View>
                  )}

                  {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                    <TouchableOpacity 
                      style={styles.cancelButton}
                      onPress={() => {
                        handleCancelAppointment(
                          appointment.id, 
                          appointment.pets.name, 
                          appointment.type
                        );
                      }}
                    >
                      <Text style={styles.cancelButtonText}>🗑️ Eliminar Cita</Text>
                    </TouchableOpacity>
                  )}

                  <Text style={[styles.createdDate, { color: isDark ? '#9CA3AF' : '#9CA3AF' }]}>
                    Agendado: {new Date(appointment.created_at).toLocaleDateString('es-ES')}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Link href="/add-appointment" asChild>
        <TouchableOpacity style={styles.floatingButton}>
          <Text style={styles.floatingButtonText}>+</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

// ... (los estilos se mantienen igual)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#6366F1',
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  pawIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pawText: {
    fontSize: 22,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
  },
  filterContainer: {
    padding: 20,
    paddingBottom: 10,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
  },
  filterButton: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  counterContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  counterText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  emptyState: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  emptyIconText: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  addButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  appointmentCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  petType: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
  },
  serviceIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  serviceDetails: {
    flex: 1,
  },
  serviceType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  serviceSchedule: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  appointmentDetails: {
    marginBottom: 15,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
    lineHeight: 22,
  },
  notesContainer: {
    marginTop: 10,
    backgroundColor: '#FEFCE8',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#B45309',
    lineHeight: 20,
  },
  // NUEVOS ESTILOS PARA EL SISTEMA DE CALIFICACIONES
  ratingSection: {
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  star: {
    fontSize: 24,
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createdDate: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    fontStyle: 'italic',
  },
  floatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#6366F1',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});