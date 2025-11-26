import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AddPet() {
  const [loading, setLoading] = useState(false);
  const [petData, setPetData] = useState({
    name: '',
    type: '',
    breed: '',
    age: '',
    weight: '',
    description: ''
  });
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  const router = useRouter();

  const [selectedType, setSelectedType] = useState('');

  const petTypes = [
    { id: 'dog', name: '🐕 Perro', color: '#4ECDC4' },
    { id: 'cat', name: '🐈 Gato', color: '#45B7D1' },
    { id: 'rabbit', name: '🐰 Conejo', color: '#FF9F89' },
    { id: 'other', name: '🐾 Otro', color: '#FDC162' }
  ];

  const handleAddPet = async () => {
    if (!petData.name || !selectedType) {
      Alert.alert('Error', 'Nombre y tipo son obligatorios');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'No hay usuario identificado');
      return;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('pets')
        .insert([
          {
            name: petData.name,
            type: selectedType,
            breed: petData.breed || null,
            age: petData.age ? parseInt(petData.age) : null,
            weight: petData.weight ? parseFloat(petData.weight) : null,
            description: petData.description || null,
            owner_id: user.id
          }
        ])
        .select();

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert('Éxito', `Mascota "${data[0]?.name}" guardada correctamente`, [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/pets-list')
          }
        ]);

        setPetData({ name: '', type: '', breed: '', age: '', weight: '', description: '' });
        setSelectedType('');
        

        setTimeout(() => {
          router.replace('/(tabs)/pets-list');
        }, 1000);
      }

    } catch (err) {
      Alert.alert('Error', 'Error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    router.back();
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
    input: {
      ...styles.input,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#D1D5DB',
      color: isDark ? colors.text : '#1F2937'
    },
    label: {
      ...styles.label,
      color: isDark ? colors.text : '#374151'
    },
    infoBox: {
      ...styles.infoBox,
      backgroundColor: isDark ? colors.card : '#EFF6FF',
      borderLeftColor: isDark ? colors.primary : '#3B82F6'
    },
    infoText: {
      ...styles.infoText,
      color: isDark ? colors.text : '#1E40AF'
    },
    pawIcon: {
      ...styles.pawIcon,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)'
    }
  };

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
            <Text style={[styles.title, { color: headerTextColor }]}>Agregar Mascota</Text>
          </View>
          <Text style={[styles.subtitle, { color: headerSubtitleColor }]}>Registra a tu compañero en Luna</Text>
        </View>
      </View>


      <View style={dynamicStyles.formContainer}>
        <View style={styles.inputGroup}>
          <Text style={dynamicStyles.label}>Nombre de la mascota</Text>
          <TextInput
            placeholder="Ingresa el nombre"
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            value={petData.name}
            onChangeText={(text) => setPetData({...petData, name: text})}
            style={dynamicStyles.input}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={dynamicStyles.label}>Tipo de mascota</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typesContainer}>
            {petTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeButton,
                  { backgroundColor: type.color },
                  selectedType === type.id && styles.typeButtonSelected
                ]}
                onPress={() => setSelectedType(type.id)}
              >
                <Text style={styles.typeButtonText}>{type.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={dynamicStyles.label}>Raza</Text>
          <TextInput
            placeholder="Ingresa la raza"
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            value={petData.breed}
            onChangeText={(text) => setPetData({...petData, breed: text})}
            style={dynamicStyles.input}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.halfInput]}>
            <Text style={dynamicStyles.label}>Edad</Text>
            <TextInput
              placeholder="Años"
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={petData.age}
              onChangeText={(text) => setPetData({...petData, age: text})}
              keyboardType="numeric"
              style={dynamicStyles.input}
            />
          </View>

          <View style={[styles.inputGroup, styles.halfInput]}>
            <Text style={dynamicStyles.label}>Peso</Text>
            <TextInput
              placeholder="Kg"
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={petData.weight}
              onChangeText={(text) => setPetData({...petData, weight: text})}
              keyboardType="numeric"
              style={dynamicStyles.input}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={dynamicStyles.label}>Descripción adicional</Text>
          <TextInput
            placeholder="Información importante sobre tu mascota"
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            value={petData.description}
            onChangeText={(text) => setPetData({...petData, description: text})}
            multiline
            numberOfLines={4}
            style={[dynamicStyles.input, styles.textArea]}
          />
        </View>

        <TouchableOpacity 
          style={[
            styles.saveButton,
            loading && styles.saveButtonDisabled,
            (!petData.name || !selectedType) && styles.saveButtonDisabled
          ]}
          onPress={handleAddPet}
          disabled={loading || !petData.name || !selectedType}
        >
          <Text style={styles.saveButtonText}>
            {loading ? " Guardando..." : "💾 Guardar Mascota"}
          </Text>
        </TouchableOpacity>

        <View style={dynamicStyles.infoBox}>
          <Text style={dynamicStyles.infoText}>
            💡 Tu mascota se guardará de forma segura y solo será visible para tu cuenta
          </Text>
        </View>
      </View>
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
    marginTop: -20,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  typesContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  typeButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButtonSelected: {
    transform: [{ scale: 1.05 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  typeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  saveButton: {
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
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  saveButtonText: {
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
  },
});