import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function EditProfile() {
  const { appUser, updateUserProfile } = useAuth();
  const { isDark, colors } = useTheme();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(appUser?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(appUser?.avatar_url || '');
  const [newImageSelected, setNewImageSelected] = useState(false);

  const handleGoBack = () => {
    router.back();
  };

  // Función para seleccionar imagen de la galería
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería para cambiar la foto de perfil.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        setAvatarUrl(result.assets[0].uri);
        setNewImageSelected(true);
      }
    } catch (error) {
      console.error('Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  // 🟡 VERSIÓN CORREGIDA - AHORA SUBE IMÁGENES TAMBIÉN
  const handleSaveProfile = async () => {
    console.log('🟡 INICIANDO GUARDADO...');
    
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre no puede estar vacío');
      return;
    }

    setLoading(true);

    try {
      console.log('🟡 Paso 1: Preparando datos...');
      
      let finalAvatarUrl = avatarUrl;

      // 🟡 SUBIR IMAGEN SI HAY UNA NUEVA
      if (newImageSelected && avatarUrl && !avatarUrl.startsWith('http')) {
        console.log('🟡 Subiendo nueva imagen...');
        finalAvatarUrl = await uploadImage(avatarUrl);
        console.log('🟡 Imagen subida:', finalAvatarUrl);
      }

      console.log('🟡 Paso 2: Actualizando perfil...');
      
      // 🟡 ACTUALIZAR CON NOMBRE E IMAGEN
      const success = await updateUserProfile({
        nombre: name.trim(),
        avatar_url: finalAvatarUrl
      });

      console.log('🟡 Paso 3: Resultado:', success);

      if (success) {
        Alert.alert('✅ Éxito', 'Perfil actualizado correctamente');
        console.log('✅ Redirigiendo...');
        router.back();
      } else {
        Alert.alert('Error', 'No se pudo actualizar el perfil');
      }
    } catch (error) {
      console.error('❌ ERROR:', error);
      Alert.alert('Error', 'No se pudo actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  // Función para subir imagen a Supabase Storage
  const uploadImage = async (uri: string): Promise<string> => {
    try {
      console.log('🟡 Subiendo imagen...');
      
      if (!appUser?.id) {
        throw new Error('No hay usuario loggeado');
      }

      // Convertir la imagen a blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // Crear nombre único para el archivo
      const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${appUser.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      console.log('🟡 Subiendo a Supabase:', filePath);

      // Subir a Supabase Storage
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(filePath, blob, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        console.error('❌ Error subiendo imagen:', error);
        throw error;
      }

      // Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      console.log('✅ Imagen subida exitosamente:', publicUrl);
      return publicUrl;
    } catch (error) {
      console.error('❌ Error en uploadImage:', error);
      throw error;
    }
  };

  // Función para obtener iniciales
  const getInitials = () => {
    if (name) {
      return name
        .split(' ')
        .map((word: string) => word.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return appUser?.email?.charAt(0).toUpperCase() || 'U';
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
    card: {
      ...styles.card,
      backgroundColor: isDark ? colors.card : 'white',
      borderColor: isDark ? colors.border : '#F3F4F6'
    },
    input: {
      ...styles.input,
      backgroundColor: isDark ? colors.background : 'white',
      borderColor: isDark ? colors.border : '#D1D5DB',
      color: isDark ? colors.text : '#1F2937'
    },
    avatarPlaceholder: {
      ...styles.avatarPlaceholder,
      backgroundColor: isDark ? colors.primary : '#6366F1'
    }
  };

  const textColor = isDark ? colors.text : '#1F2937';
  const headerTextColor = isDark ? colors.text : 'white';

  return (
    <ScrollView style={dynamicStyles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={dynamicStyles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
              <Text style={[styles.backButtonText, { color: headerTextColor }]}>← Volver</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.logoContainer}>
            <Text style={[styles.title, { color: headerTextColor }]}>Editar Perfil</Text>
          </View>
          <Text style={[styles.subtitle, { color: headerTextColor }]}>Actualiza tu información personal</Text>
        </View>
      </View>

      {/* Contenido */}
      <View style={styles.content}>
        {/* Sección Avatar */}
        <View style={[dynamicStyles.card, styles.avatarSection]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Foto de Perfil</Text>
          
          <View style={styles.avatarContainer}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={dynamicStyles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{getInitials()}</Text>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.changePhotoButton}
              onPress={pickImage}
              disabled={loading}
            >
              <Text style={styles.changePhotoText}>
                {loading ? '🔄' : '📷'} Cambiar Foto
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sección Información Personal */}
        <View style={[dynamicStyles.card, styles.infoSection]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Información Personal</Text>
          
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Nombre</Text>
            <TextInput
              placeholder="Ingresa tu nombre"
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={name}
              onChangeText={setName}
              style={dynamicStyles.input}
              editable={!loading}
            />
          </View>
        </View>

        {/* Botón Guardar */}
        <TouchableOpacity 
          style={[
            styles.saveButton, 
            loading && styles.saveButtonDisabled,
            (!name.trim()) && styles.saveButtonDisabled
          ]}
          onPress={handleSaveProfile}
          disabled={loading || !name.trim()}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              💾 Guardar Cambios
            </Text>
          )}
        </TouchableOpacity>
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
    marginBottom: 10,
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
  content: {
    padding: 20,
    marginTop: -20,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  avatarSection: {
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  changePhotoButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  changePhotoText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  infoSection: {},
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
  },
  saveButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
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
});