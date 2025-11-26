import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface Pet {
  id: number;
  name: string;
  type: string;
}

interface ActiveAppointment {
  pet_id: number;
  type: string;
  appointment_date: string;
  status: string;
}

export default function AddAppointment() {
  const [loading, setLoading] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<string>('');
  const [appointmentType, setAppointmentType] = useState<'veterinario' | 'paseo' | 'baño'>('veterinario');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  const router = useRouter();

  // 🆕 ESTADO MEJORADO - Guardar info completa de citas activas
  const [activeAppointments, setActiveAppointments] = useState<ActiveAppointment[]>([]);

  const loadPets = async () => {
    try {
      if (!user) {
        Alert.alert('Error', 'No hay usuario identificado');
        return;
      }

      const { data, error } = await supabase
        .from('pets')
        .select('id, name, type')
        .eq('owner_id', user.id)
        .order('name');

      if (error) {
        console.log('Error cargando mascotas:', error);
        Alert.alert('Error', 'No se pudieron cargar las mascotas');
      } else {
        console.log('Mascotas del usuario cargadas:', data);
        setPets(data || []);
        if (data && data.length > 0) {
          setSelectedPet(data[0].id.toString());
        } else {
          setSelectedPet('');
        }

        // 🆕 CARGAR CITAS ACTIVAS CON INFO COMPLETA
        await loadActiveAppointments();
      }
    } catch (err) {
      console.log('Error general:', err);
      Alert.alert('Error', 'Error al cargar mascotas');
    }
  };

  // 🆕 FUNCIÓN MEJORADA PARA CARGAR CITAS ACTIVAS
  const loadActiveAppointments = async () => {
    try {
      if (!user) return;

      // Obtener todas las mascotas del usuario
      const { data: userPets, error: petsError } = await supabase
        .from('pets')
        .select('id')
        .eq('owner_id', user.id);

      if (petsError || !userPets || userPets.length === 0) return;

      const petIds = userPets.map(pet => pet.id);
      
      const { data: activeAppointmentsData, error } = await supabase
        .from('appointments')
        .select('pet_id, type, appointment_date, status')
        .in('pet_id', petIds)
        .in('status', ['pending', 'confirmed']);

      if (error) {
        console.log('Error cargando citas activas:', error);
        return;
      }

      setActiveAppointments(activeAppointmentsData || []);
      console.log('Citas activas cargadas:', activeAppointmentsData);

    } catch (err) {
      console.log('Error cargando citas activas:', err);
    }
  };

  useEffect(() => {
    loadPets();
  }, [user]);

  // 🆕 FUNCIÓN PARA VERIFICAR CONFLICTOS ESPECÍFICOS
  const checkAppointmentConflict = (petId: number, type: string, day: string, time: string): string | null => {
    if (!day || !time) return null;

    const selectedPetId = parseInt(selectedPet);
    
    // Buscar citas activas para esta mascota específica
    const petActiveAppointments = activeAppointments.filter(apt => apt.pet_id === selectedPetId);
    
    // Verificar si ya tiene una cita del MISMO tipo
    const sameTypeAppointment = petActiveAppointments.find(apt => 
      apt.type === type && apt.status !== 'cancelled'
    );

    if (sameTypeAppointment) {
      return `"${pets.find(p => p.id === selectedPetId)?.name}" ya tiene una cita de ${type} pendiente.`;
    }

    // 🆕 OPCIONAL: Verificar conflicto de horario (mismo día y hora)
    const timeConflict = petActiveAppointments.find(apt => {
      // Convertir la cita existente a día y hora para comparar
      const aptDate = new Date(apt.appointment_date);
      const aptDay = aptDate.toLocaleDateString('es-ES', { weekday: 'long' });
      const aptTime = aptDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      
      return aptDay.toLowerCase().includes(day.toLowerCase()) && 
             aptTime === time && 
             apt.status !== 'cancelled';
    });

    if (timeConflict) {
      return `"${pets.find(p => p.id === selectedPetId)?.name}" ya tiene una cita programada para el ${day} a las ${time}.`;
    }

    return null; // No hay conflictos
  };

  const handleAddAppointment = async () => {
    console.log('🎯 INICIANDO AGENDADO...', {
      selectedPet,
      appointmentType,
      selectedDay,
      selectedTime,
      notes
    });

    if (!selectedPet || !selectedDay || !selectedTime) {
      Alert.alert('Error', 'Selecciona mascota, día y hora');
      return;
    }

    const petId = parseInt(selectedPet);
    const selectedPetObj = pets.find(pet => pet.id === petId);

    // 🆕 VERIFICAR CONFLICTOS ESPECÍFICOS
    const conflict = checkAppointmentConflict(petId, appointmentType, selectedDay, selectedTime);
    if (conflict) {
      Alert.alert(
        '❌ Conflicto de Cita',
        conflict + '\n\nPor favor, selecciona un tipo de servicio diferente o cambia el horario.',
        [{ text: 'Entendido' }]
      );
      return;
    }

    setLoading(true);

    try {
      const appointmentInfo = {
        dia: selectedDay,
        hora: selectedTime,
        tipo_servicio: appointmentType,
        mascota: selectedPetObj?.name
      };

      // 🆕 MEJORAR LA CREACIÓN DE FECHA - Simular fecha real basada en día seleccionado
      const exampleDate = new Date();
      
      // Convertir día de la semana a fecha real (próxima ocurrencia)
      const daysMap: { [key: string]: number } = {
        'lunes': 1, 'martes': 2, 'miércoles': 3, 'jueves': 4, 'viernes': 5
      };
      
      const targetDay = daysMap[selectedDay.toLowerCase()];
      if (targetDay) {
        const currentDay = exampleDate.getDay(); // 0=Domingo, 1=Lunes, etc.
        let daysToAdd = targetDay - currentDay;
        if (daysToAdd <= 0) daysToAdd += 7; // Si ya pasó, ir a la próxima semana
        exampleDate.setDate(exampleDate.getDate() + daysToAdd);
      } else {
        exampleDate.setDate(exampleDate.getDate() + 7); // Fallback
      }
      
      const [hours, minutes] = selectedTime.split(':').map(Number);
      exampleDate.setHours(hours, minutes, 0, 0);

      const appointmentData = {
        pet_id: petId,
        type: appointmentType,
        appointment_date: exampleDate.toISOString(), 
        status: 'pending',
        notes: JSON.stringify(appointmentInfo) 
      };

      console.log('📅 INFORMACIÓN GUARDADA:', appointmentData);

      const { error: insertError } = await supabase
        .from('appointments')
        .insert([appointmentData]);

      if (insertError) {
        console.log('❌ ERROR AL INSERTAR:', insertError);
        Alert.alert('Error al Guardar', 
          `No se pudo agendar la cita: ${insertError.message}`
        );
      } else {
        console.log('✅ CITA INSERTADA EXITOSAMENTE');
        
        // 🆕 ACTUALIZAR ESTADO LOCAL
        await loadActiveAppointments();
        
        Alert.alert(
          '✅ ¡Cita Agendada!', 
          `Cita de ${appointmentType} agendada correctamente para ${selectedPetObj?.name} el ${selectedDay} a las ${selectedTime}.`,
          [
            {
              text: 'Ver Mis Citas',
              onPress: () => router.replace('/(tabs)/appointments-list')
            },
            {
              text: 'Agendar Otra',
              style: 'cancel',
              onPress: () => {
                // Limpiar solo tipo de servicio, mantener mascota seleccionada
                setAppointmentType('veterinario');
                setSelectedDay('');
                setSelectedTime('');
                setNotes('');
              }
            }
          ]
        );

        // Limpiar formulario
        setAppointmentType('veterinario');
        setSelectedDay('');
        setSelectedTime('');
        setNotes('');
      }

    } catch (err) {
      console.log('🔥 ERROR GENERAL:', err);
      Alert.alert('Error', 'Error inesperado: ' + String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  // 🆕 FUNCIÓN MEJORADA PARA OBTENER DIAS DISPONIBLES
  const getAvailableDays = () => {
    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    
    switch (appointmentType) {
      case 'paseo':
        return days.filter(day => ['Lunes', 'Miércoles', 'Viernes'].includes(day));
      case 'baño':
        return days.filter(day => ['Lunes', 'Miércoles', 'Viernes'].includes(day));
      case 'veterinario':
        return days;
      default:
        return days;
    }
  };

  // 🆕 FUNCIÓN MEJORADA PARA OBTENER HORARIOS DISPONIBLES
  const getAvailableTimes = () => {
    switch (appointmentType) {
      case 'paseo':
        return ['08:00', '09:00', '10:00']; // Más horarios para paseos
      case 'baño':
        return ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
      case 'veterinario':
        return ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
      default:
        return ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
    }
  };

  // 🆕 FUNCIÓN PARA OBTENER INFO DE CITAS ACTIVAS DE UNA MASCOTA
  const getPetActiveAppointmentsInfo = (petId: number) => {
    return activeAppointments.filter(apt => apt.pet_id === petId);
  };

  const getServiceInfo = () => {
    switch (appointmentType) {
      case 'paseo':
        return {
          icon: '🚶',
          description: 'Paseos recreativos para tu mascota',
          schedule: 'Lunes, Miércoles y Viernes\n⏰ Horario: 8:00 AM - 10:00 AM',
          color: '#4ECDC4'
        };
      case 'veterinario':
        return {
          icon: '🏥',
          description: 'Consulta médica y cuidados veterinarios',
          schedule: 'Lunes a Viernes\n⏰ Horario: 8:00 AM - 4:00 PM',
          color: '#45B7D1'
        };
      case 'baño':
        return {
          icon: '🛁',
          description: 'Baño completo y cuidados estéticos',
          schedule: 'Lunes, Miércoles y Viernes\n⏰ Horario: 9:00 AM - 4:00 PM',
          color: '#96CEB4'
        };
      default:
        return {
          icon: '📅',
          description: 'Servicio personalizado',
          schedule: 'Horarios disponibles',
          color: '#6366F1'
        };
    }
  };

  const currentServiceInfo = getServiceInfo();

  // 🆕 FUNCIÓN PARA OBTENER ESTILOS DE BOTÓN DE MASCOTA
  const getPetButtonStyle = (petId: number) => {
    const petAppointments = getPetActiveAppointmentsInfo(petId);
    const hasAppointments = petAppointments.length > 0;
    
    return [
      dynamicStyles.petButton, 
      selectedPet === petId.toString() && styles.petButtonSelected,
      hasAppointments && styles.petButtonWithAppointments
    ];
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
    formContainer: {
      ...styles.formContainer,
      backgroundColor: isDark ? colors.background : 'transparent'
    },
    warningContainer: {
      ...styles.warningContainer,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#F3F4F6'
    },
    warningIcon: {
      ...styles.warningIcon,
      backgroundColor: isDark ? colors.primary + '20' : '#FEF3C7'
    },
    serviceInfo: {
      ...styles.serviceInfo,
      backgroundColor: isDark ? colors.card : 'white',
      borderLeftColor: isDark ? colors.primary : currentServiceInfo.color
    },
    input: {
      ...styles.input,
      backgroundColor: isDark ? colors.background : 'white',
      borderColor: isDark ? colors.border : '#D1D5DB',
      color: isDark ? colors.text : '#1F2937'
    },
    infoBox: {
      ...styles.infoBox,
      backgroundColor: isDark ? colors.card : '#EFF6FF',
      borderLeftColor: isDark ? colors.primary : '#3B82F6'
    },
    petButton: {
      ...styles.petButton,
      backgroundColor: isDark ? colors.border : '#E5E7EB'
    },
    serviceTypeButton: {
      ...styles.serviceTypeButton,
      backgroundColor: isDark ? colors.border : '#E5E7EB'
    },
    dayButton: {
      ...styles.dayButton,
      backgroundColor: isDark ? colors.border : '#E5E7EB'
    },
    timeButton: {
      ...styles.timeButton,
      backgroundColor: isDark ? colors.border : '#E5E7EB'
    },
    pawIcon: {
      ...styles.pawIcon,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)'
    }
  };

  const textColor = isDark ? colors.text : undefined;
  const textColorDark = isDark ? colors.text : '#1F2937';
  const textColorGray = isDark ? colors.text : '#6B7280';
  const textColorMedium = isDark ? colors.text : '#374151';
  
  const headerTextColor = isDark ? colors.text : 'white';
  const headerSubtitleColor = isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.9)';

  return (
    <ScrollView style={dynamicStyles.container} showsVerticalScrollIndicator={false}>
      <View style={dynamicStyles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
              <Text style={[styles.backButtonText, { color: headerTextColor }]}>← Volver</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.logoContainer}>
            <View style={dynamicStyles.pawIcon}>
              <Text style={styles.pawText}>🐾</Text>
            </View>
            <Text style={[styles.title, { color: headerTextColor }]}>Agendar Cita</Text>
          </View>
          <Text style={[styles.subtitle, { color: headerSubtitleColor }]}>Programa el cuidado de tu compañero</Text>
        </View>
      </View>

      {pets.length === 0 ? (
        <View style={dynamicStyles.warningContainer}>
          <View style={dynamicStyles.warningIcon}>
            <Text style={styles.warningIconText}>🐕</Text>
          </View>
          <Text style={[styles.warningTitle, { color: isDark ? colors.text : '#92400E' }]}>Primero agrega una mascota</Text>
          <Text style={[styles.warningText, { color: isDark ? colors.text : '#B45309' }]}>
            Necesitas registrar al menos una mascota para poder agendar citas
          </Text>
          <Link href="/add-pet" asChild>
            <TouchableOpacity style={styles.warningButton}>
              <Text style={styles.warningButtonText}>Agregar Mascota</Text>
            </TouchableOpacity>
          </Link>
        </View>
      ) : (
        <View style={dynamicStyles.formContainer}>
          <View style={dynamicStyles.serviceInfo}>
            <Text style={styles.serviceIcon}>{currentServiceInfo.icon}</Text>
            <View style={styles.serviceDetails}>
              <Text style={[styles.serviceName, { color: textColorDark }]}>
                {appointmentType === 'veterinario' ? 'Veterinario' : 
                 appointmentType === 'paseo' ? 'Paseo' : 'Baño y Cuidados'}
              </Text>
              <Text style={[styles.serviceDescription, { color: textColorGray }]}>{currentServiceInfo.description}</Text>
              <Text style={[styles.serviceSchedule, { color: isDark ? colors.primary : '#10B981' }]}>{currentServiceInfo.schedule}</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColorMedium }]}>Mascota</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typesContainer}>
              {pets.map((pet) => {
                const petAppointments = getPetActiveAppointmentsInfo(pet.id);
                const hasAppointments = petAppointments.length > 0;
                
                return (
                  <TouchableOpacity
                    key={pet.id}
                    style={getPetButtonStyle(pet.id)}
                    onPress={() => setSelectedPet(pet.id.toString())}
                  >
                    <Text style={[
                      styles.petButtonText,
                      selectedPet === pet.id.toString() && styles.petButtonTextSelected,
                      { color: isDark ? colors.text : '#374151' }
                    ]}>
                      {pet.name} {hasAppointments && `(${petAppointments.length})`}
                    </Text>
                    {hasAppointments && (
                      <Text style={styles.petAppointmentsText}>
                        {petAppointments.length} cita{petAppointments.length > 1 ? 's' : ''} activa{petAppointments.length > 1 ? 's' : ''}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {/* 🆕 INFORMACIÓN SOBRE CITAS ACTIVAS */}
            {activeAppointments.length > 0 && (
              <View style={styles.appointmentsInfo}>
                <Text style={[styles.appointmentsInfoText, { color: isDark ? '#93C5FD' : '#1E40AF' }]}>
                  💡 Los números indican citas activas por mascota
                </Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColorMedium }]}>Tipo de Servicio</Text>
            <View style={styles.serviceTypesContainer}>
              {[
                { value: 'veterinario', label: '🏥 Veterinario' },
                { value: 'paseo', label: '🚶 Paseo' },
                { value: 'baño', label: '🛁 Baño' }
              ].map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    dynamicStyles.serviceTypeButton,
                    appointmentType === type.value && styles.serviceTypeButtonSelected
                  ]}
                  onPress={() => { 
                    setAppointmentType(type.value as any); 
                    setSelectedDay(''); 
                    setSelectedTime(''); 
                  }}
                >
                  <Text style={[
                    styles.serviceTypeButtonText,
                    appointmentType === type.value && styles.serviceTypeButtonTextSelected,
                    { color: isDark ? colors.text : '#374151' }
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColorMedium }]}>Selecciona Día</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typesContainer}>
              {getAvailableDays().map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[
                    dynamicStyles.dayButton, 
                    selectedDay === day && styles.dayButtonSelected
                  ]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text style={[
                    styles.dayButtonText,
                    selectedDay === day && styles.dayButtonTextSelected,
                    { color: isDark ? colors.text : '#374151' }
                  ]}>
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[styles.scheduleInfo, { color: textColorGray }]}>
              {currentServiceInfo.schedule}
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColorMedium }]}>Selecciona Hora</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typesContainer}>
              {getAvailableTimes().map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    dynamicStyles.timeButton, 
                    selectedTime === time && styles.timeButtonSelected
                  ]}
                  onPress={() => setSelectedTime(time)}
                >
                  <Text style={[
                    styles.timeButtonText,
                    selectedTime === time && styles.timeButtonTextSelected,
                    { color: isDark ? colors.text : '#374151' }
                  ]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColorMedium }]}>Notas Adicionales</Text>
            <TextInput
              placeholder="Información importante sobre tu mascota..."
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={[dynamicStyles.input, styles.textArea]}
              editable={!loading}
            />
          </View>

          {/* 🆕 VERIFICACIÓN DE CONFLICTO EN TIEMPO REAL */}
          {selectedPet && selectedDay && selectedTime && (
            (() => {
              const conflict = checkAppointmentConflict(
                parseInt(selectedPet), 
                appointmentType, 
                selectedDay, 
                selectedTime
              );
              
              if (conflict) {
                return (
                  <View style={styles.conflictWarning}>
                    <Text style={styles.conflictWarningText}>⚠️ {conflict}</Text>
                  </View>
                );
              }
              
              return null;
            })()
          )}

          <TouchableOpacity 
            style={[
              styles.submitButton, 
              (loading || !selectedPet || !selectedDay || !selectedTime) && styles.submitButtonDisabled
            ]}
            onPress={handleAddAppointment}
            disabled={loading || !selectedPet || !selectedDay || !selectedTime}
          >
            <Text style={styles.submitButtonText}>
              {loading ? '🔄 Agendando...' : '📅 Agendar Cita'}
            </Text>
          </TouchableOpacity>

          <View style={dynamicStyles.infoBox}>
            <Text style={[styles.infoText, { color: isDark ? colors.text : '#1E40AF' }]}>
              💡 Recibirás una confirmación cuando el administrador apruebe tu cita
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTop: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 15,
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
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
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  formContainer: {
    padding: 20,
    marginTop: -20,
  },
  warningContainer: {
    margin: 20,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  warningIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  warningIconText: {
    fontSize: 32,
  },
  warningTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  warningText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  warningButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  warningButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  serviceInfo: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  serviceIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    marginBottom: 6,
  },
  serviceSchedule: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  typesContainer: {
    flexDirection: 'row',
  },
  petButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 100,
  },
  petButtonSelected: {
    backgroundColor: '#6366F1',
  },
  petButtonWithAppointments: {
    borderColor: '#F59E0B',
    borderWidth: 1,
  },
  petButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  petButtonTextSelected: {
    color: 'white',
  },
  petAppointmentsText: {
    fontSize: 10,
    color: '#F59E0B',
    marginTop: 2,
    fontWeight: '600',
  },
  appointmentsInfo: {
    marginTop: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  appointmentsInfoText: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  scheduleInfo: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  serviceTypesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  serviceTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginRight: 8,
    alignItems: 'center',
  },
  serviceTypeButtonSelected: {
    backgroundColor: '#6366F1',
  },
  serviceTypeButtonText: {
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
  },
  serviceTypeButtonTextSelected: {
    color: 'white',
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  dayButtonSelected: {
    backgroundColor: '#10B981',
  },
  dayButtonText: {
    fontWeight: '600',
  },
  dayButtonTextSelected: {
    color: 'white',
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  timeButtonSelected: {
    backgroundColor: '#3B82F6',
  },
  timeButtonText: {
    fontWeight: '600',
  },
  timeButtonTextSelected: {
    color: 'white',
  },
  input: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  conflictWarning: {
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
    marginBottom: 16,
  },
  conflictWarningText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoBox: {
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});