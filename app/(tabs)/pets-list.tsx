import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface Pet {
  id: number;
  name: string;
  type: string;
  breed: string | null;
  age: number | null;
  weight: number | null;
  description: string | null;
  created_at: string;
}

export default function PetsList() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    type: '',
    breed: '',
    age: '',
    weight: '',
    description: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    loadPets();
    

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, [user]);

  const loadPets = async () => {
    try {
      if (!user) {
        Alert.alert('Error', 'No hay usuario identificado');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        setPets(data || []);
      }
    } catch (err) {
      Alert.alert('Error', 'Error al cargar mascotas');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePet = async (petId: number, petName: string) => {
    const confirmar = window.confirm(`¿Estás seguro de que quieres eliminar a ${petName}?`);
    
    if (!confirmar) return;

    try {
      const { error } = await supabase
        .from('pets')
        .delete()
        .eq('id', petId);

      if (error) {
        Alert.alert('Error', 'No se pudo eliminar - ' + error.message);
      } else {
        Alert.alert(' Éxito', `${petName} eliminado correctamente`);
        loadPets();
      }
    } catch (err) {
      Alert.alert('Error', 'Error inesperado al eliminar');
    }
  };

  const handleEditPet = (pet: Pet) => {
    setEditingPet(pet);
    setEditForm({
      name: pet.name,
      type: pet.type,
      breed: pet.breed || '',
      age: pet.age ? pet.age.toString() : '',
      weight: pet.weight ? pet.weight.toString() : '',
      description: pet.description || ''
    });
    setEditModalVisible(true);
    setIsSaving(false);
    isSavingRef.current = false;
  };

  const handleSaveEdit = async () => {
    if (isSavingRef.current || !editingPet) return;

    if (!editForm.name || !editForm.type) {
      Alert.alert('Error', 'Nombre y tipo son obligatorios');
      return;
    }

    if (editForm.age) {
      const edad = parseInt(editForm.age);
      if (isNaN(edad) || edad < 0 || edad > 50) {
        Alert.alert('Error', 'La edad debe ser entre 0 y 50 años');
        return;
      }
    }

    if (editForm.weight) {
      const peso = parseFloat(editForm.weight);
      if (isNaN(peso) || peso < 0 || peso > 200) {
        Alert.alert('Error', 'El peso debe ser entre 0 y 200 kg');
        return;
      }
    }

    isSavingRef.current = true;
    setIsSaving(true);

    try {
      const updateData = {
        name: editForm.name,
        type: editForm.type,
        breed: editForm.breed || null,
        age: editForm.age ? parseInt(editForm.age) : null,
        weight: editForm.weight ? parseFloat(editForm.weight) : null,
        description: editForm.description || null
      };

      const { error } = await supabase
        .from('pets')
        .update(updateData)
        .eq('id', editingPet.id);

      if (error) {
        Alert.alert('Error', 'No se pudo actualizar: ' + error.message);
      } else {
        Alert.alert(' Éxito', `${editForm.name} actualizado correctamente`);
        setEditModalVisible(false);
        setEditingPet(null);
        setTimeout(() => loadPets(), 500);
      }
    } catch (err) {
      Alert.alert('Error', 'Error al actualizar mascota');
    } finally {
      setTimeout(() => {
        isSavingRef.current = false;
        setIsSaving(false);
      }, 1000);
    }
  };

  const handleCloseModal = () => {
    setEditModalVisible(false);
    setEditingPet(null);
    setIsSaving(false);
    isSavingRef.current = false;
  };

  const getPetIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'dog': '🐕',
      'cat': '🐈',
      'rabbit': '🐰',
      'hamster': '🐹',
      'Perro': '🐕',
      'Gato': '🐈',
      'Conejo': '🐰',
      'Hámster': '🐹'
    };
    return icons[type] || '🐾';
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
    list: {
      ...styles.list,
      backgroundColor: isDark ? colors.background : 'transparent'
    },
    petCard: {
      ...styles.petCard,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#F3F4F6'
    },
    petIconContainer: {
      ...styles.petIconContainer,
      backgroundColor: isDark ? colors.primary + '20' : '#EFF6FF'
    },
    petTypeBadge: {
      ...styles.petTypeBadge,
      backgroundColor: isDark ? colors.primary + '40' : '#E0F2FE'
    },
    descriptionContainer: {
      ...styles.descriptionContainer,
      backgroundColor: isDark ? colors.primary + '20' : '#FFFBEB'
    },
    modalContainer: {
      ...styles.modalContainer,
      backgroundColor: isDark ? colors.card : 'white'
    },
    modalHeader: {
      ...styles.modalHeader,
      borderBottomColor: isDark ? colors.border : '#F3F4F6'
    },
    input: {
      ...styles.input,
      backgroundColor: isDark ? colors.background : 'white',
      borderColor: isDark ? colors.border : '#D1D5DB',
      color: isDark ? colors.text : '#1F2937'
    },
    modalActions: {
      ...styles.modalActions,
      borderTopColor: isDark ? colors.border : '#F3F4F6'
    },
    closeButton: {
      ...styles.closeButton,
      backgroundColor: isDark ? colors.border : '#F3F4F6'
    },
    cancelButton: {
      ...styles.cancelButton,
      backgroundColor: isDark ? colors.border : '#F3F4F6'
    },
    emptyIllustration: {
      ...styles.emptyIllustration,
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

  if (loading) {
    return (
      <View style={dynamicStyles.container}>
        <Text style={[styles.loadingText, { color: textColorGray }]}>Cargando tus mascotas...</Text>
      </View>
    );
  }

  return (
    <View style={dynamicStyles.container}>
      <Animated.View 
        style={[
          dynamicStyles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={dynamicStyles.pawIcon}>
              <Text style={styles.pawText}>🐾</Text>
            </View>
            <Text style={[styles.title, { color: headerTextColor }]}>Mis Mascotas</Text>
          </View>
          <Text style={[styles.subtitle, { color: headerSubtitleColor }]}>
            {pets.length} compañero{pets.length !== 1 ? 's' : ''} registrado{pets.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </Animated.View>

      <ScrollView style={dynamicStyles.list} showsVerticalScrollIndicator={false}>
        {pets.length === 0 ? (
          <Animated.View 
            style={[
              styles.emptyState,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={dynamicStyles.emptyIllustration}>
              <Text style={styles.emptyIcon}>🐾</Text>
            </View>
            <Text style={[styles.emptyTitle, { color: textColorDark }]}>No tienes mascotas registradas</Text>
            <Text style={[styles.emptyText, { color: textColorGray }]}>Comienza agregando tu primer compañero</Text>
            <Link href="/add-pet" asChild>
              <TouchableOpacity style={styles.addButton}>
                <Text style={styles.addButtonText}>Agregar Primera Mascota</Text>
              </TouchableOpacity>
            </Link>
          </Animated.View>
        ) : (
          pets.map((pet, index) => (
            <Animated.View 
              key={pet.id}
              style={[
                dynamicStyles.petCard,
                {
                  opacity: fadeAnim,
                  transform: [{
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 50],
                      outputRange: [0, 20 * index]
                    })
                  }]
                }
              ]}
            >
              <View style={styles.petHeader}>
                <View style={styles.petMainInfo}>
                  <View style={dynamicStyles.petIconContainer}>
                    <Text style={styles.petIcon}>{getPetIcon(pet.type)}</Text>
                  </View>
                  <View style={styles.petInfo}>
                    <Text style={[styles.petName, { color: textColorDark }]}>{pet.name}</Text>
                    <View style={dynamicStyles.petTypeBadge}>
                      <Text style={[styles.petType, { color: isDark ? colors.text : '#0369A1' }]}>{pet.type}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.petActions}>
                  <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => handleEditPet(pet)}
                  >
                    <Text style={styles.editButtonText}>✏️ Editar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeletePet(pet.id, pet.name)}
                  >
                    <Text style={styles.deleteButtonText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.petDetails}>
                {pet.breed && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>🐕</Text>
                    <Text style={[styles.detailText, { color: textColorGray }]}>Raza: {pet.breed}</Text>
                  </View>
                )}
                {pet.age && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>🎂</Text>
                    <Text style={[styles.detailText, { color: textColorGray }]}>Edad: {pet.age} años</Text>
                  </View>
                )}
                {pet.weight && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>⚖️</Text>
                    <Text style={[styles.detailText, { color: textColorGray }]}>Peso: {pet.weight} kg</Text>
                  </View>
                )}
                {pet.description && (
                  <View style={dynamicStyles.descriptionContainer}>
                    <Text style={styles.descriptionIcon}>📝</Text>
                    <Text style={[styles.descriptionText, { color: isDark ? colors.text : '#92400E' }]}>{pet.description}</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.petFooter}>
                <Text style={[styles.petDate, { color: textColorGray }]}>
                  Registrado el {new Date(pet.created_at).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </Text>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>


      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={dynamicStyles.modalContainer}>
            <View style={dynamicStyles.modalHeader}>
              <Text style={[styles.modalTitle, { color: textColorDark }]}>Editar Mascota</Text>
              <TouchableOpacity onPress={handleCloseModal} style={dynamicStyles.closeButton}>
                <Text style={[styles.closeButtonText, { color: textColorGray }]}>×</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: textColorMedium }]}>Nombre</Text>
                <TextInput
                  placeholder="Nombre de la mascota"
                  placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                  value={editForm.name}
                  onChangeText={(text) => setEditForm({...editForm, name: text})}
                  style={dynamicStyles.input}
                  editable={!isSaving}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: textColorMedium }]}>Tipo</Text>
                <TextInput
                  placeholder="Tipo de mascota"
                  placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                  value={editForm.type}
                  onChangeText={(text) => setEditForm({...editForm, type: text})}
                  style={dynamicStyles.input}
                  editable={!isSaving}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: textColorMedium }]}>Raza</Text>
                <TextInput
                  placeholder="Raza de la mascota"
                  placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                  value={editForm.breed}
                  onChangeText={(text) => setEditForm({...editForm, breed: text})}
                  style={dynamicStyles.input}
                  editable={!isSaving}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfInput]}>
                  <Text style={[styles.label, { color: textColorMedium }]}>Edad</Text>
                  <TextInput
                    placeholder="Años"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={editForm.age}
                    onChangeText={(text) => {
                      const soloNumeros = text.replace(/[^0-9]/g, '');
                      if (soloNumeros === '' || parseInt(soloNumeros) <= 50) {
                        setEditForm({...editForm, age: soloNumeros});
                      }
                    }}
                    keyboardType="numeric"
                    maxLength={2}
                    style={dynamicStyles.input}
                    editable={!isSaving}
                  />
                </View>

                <View style={[styles.inputGroup, styles.halfInput]}>
                  <Text style={[styles.label, { color: textColorMedium }]}>Peso</Text>
                  <TextInput
                    placeholder="Kg"
                    placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                    value={editForm.weight}
                    onChangeText={(text) => {
                      const soloNumeros = text.replace(/[^0-9.]/g, '');
                      if (soloNumeros === '' || parseFloat(soloNumeros) <= 200) {
                        setEditForm({...editForm, weight: soloNumeros});
                      }
                    }}
                    keyboardType="decimal-pad"
                    maxLength={6}
                    style={dynamicStyles.input}
                    editable={!isSaving}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: textColorMedium }]}>Descripción</Text>
                <TextInput
                  placeholder="Información adicional sobre tu mascota"
                  placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                  value={editForm.description}
                  onChangeText={(text) => setEditForm({...editForm, description: text})}
                  multiline
                  numberOfLines={3}
                  style={[dynamicStyles.input, styles.textArea]}
                  editable={!isSaving}
                />
              </View>
            </ScrollView>

            <View style={dynamicStyles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalButton, dynamicStyles.cancelButton]}
                onPress={handleCloseModal}
                disabled={isSaving}
              >
                <Text style={[styles.cancelButtonText, { color: textColorMedium }]}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton, isSaving && styles.saveButtonDisabled]}
                onPress={handleSaveEdit}
                disabled={isSaving}
              >
                <Text style={styles.saveButtonText}>
                  {isSaving ? ' Guardando...' : ' Guardar Cambios'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Link href="/add-pet" asChild>
        <TouchableOpacity style={styles.floatingButton}>
          <Text style={styles.floatingButtonText}>+</Text>
        </TouchableOpacity>
      </Link>
    </View>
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
  list: {
    flex: 1,
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    padding: 30,
  },
  emptyIllustration: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 25,
  },
  addButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#10B981',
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
  petCard: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  petHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  petMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  petIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  petIcon: {
    fontSize: 20,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  petTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  petType: {
    fontSize: 12,
    fontWeight: '600',
  },
  petActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#FBBF24',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
    padding: 8,
    borderRadius: 8,
  },
  deleteButtonText: {
    fontSize: 14,
    color: 'white',
  },
  petDetails: {
    marginBottom: 15,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  detailText: {
    fontSize: 14,
  },
  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
  },
  descriptionIcon: {
    fontSize: 14,
    marginRight: 8,
    marginTop: 2,
  },
  descriptionText: {
    fontSize: 14,
    flex: 1,
    fontStyle: 'italic',
  },
  petFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  petDate: {
    fontSize: 12,
    textAlign: 'right',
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  floatingButtonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalContent: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#10B981',
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});