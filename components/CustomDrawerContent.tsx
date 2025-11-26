import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { Image, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function CustomDrawerContent(props: any) {
  const { theme, toggleTheme, isDark } = useTheme();
  const { signOut, user, appUser } = useAuth();

  // Función para obtener las iniciales del nombre
  const getInitials = () => {
    if (appUser?.name) {
      return appUser.name
        .split(' ')
        .map((word: string) => word.charAt(0)) // ✅ Corregido: agregué tipado
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  // Función para manejar la edición del perfil
  const handleEditProfile = () => {
    props.navigation.navigate('edit-profile');
  };

  return (
    <DrawerContentScrollView 
      {...props} 
      style={isDark ? styles.darkContainer : styles.lightContainer}
      contentContainerStyle={styles.drawerContent}
    >
      {/* SECCIÓN DE PERFIL MEJORADA */}
      <TouchableOpacity 
        style={styles.profileSection}
        onPress={handleEditProfile}
      >
        <View style={styles.avatarContainer}>
          {appUser?.avatar_url ? (
            <Image 
              source={{ uri: appUser.avatar_url }} 
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatarPlaceholder, isDark ? styles.avatarDark : styles.avatarLight]}>
              <Text style={styles.avatarText}>{getInitials()}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.editIcon} onPress={handleEditProfile}>
            <Ionicons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.profileInfo}>
          <Text style={[styles.userName, isDark ? styles.darkText : null]}>
            {appUser?.name || 'Usuario'}
          </Text>
          <Text style={[styles.userEmail, isDark ? styles.darkText : null]}>
            {user?.email}
          </Text>
          <Text style={[styles.userRole, isDark ? styles.roleDark : styles.roleLight]}>
            {appUser?.role === 'admin' ? '👑 Administrador' : '👤 Usuario'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* SECCIÓN DE NAVEGACIÓN */}
      <View style={styles.navigationSection}>
        <DrawerItem
          label="Inicio"
          onPress={() => props.navigation.navigate('(tabs)')}
          icon={({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          )}
          labelStyle={[styles.drawerLabel, isDark ? styles.darkText : null]}
        />

        <DrawerItem
          label="Mi Perfil"
          onPress={handleEditProfile}
          icon={({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          )}
          labelStyle={[styles.drawerLabel, isDark ? styles.darkText : null]}
        />
      </View>

      {/* SECCIÓN DE CONFIGURACIÓN */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark ? styles.darkText : null]}>
          Configuración
        </Text>
        
        <View style={styles.themeSwitchContainer}>
          <Text style={[styles.themeLabel, isDark ? styles.darkText : null]}>
            Modo Oscuro
          </Text>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={isDark ? '#f5dd4b' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* BOTÓN CERRAR SESIÓN */}
      <View style={styles.bottomSection}>
        <DrawerItem
          label="Cerrar Sesión"
          onPress={signOut}
          icon={({ color, size }) => (
            <Ionicons name="log-out" size={size} color={color} />
          )}
          labelStyle={[styles.logoutLabel, isDark ? styles.darkText : null]}
        />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  lightContainer: {
    backgroundColor: '#ffffff',
  },
  darkContainer: {
    backgroundColor: '#1a1a1a',
  },
  drawerContent: {
    flex: 1,
  },
  // ESTILOS PARA LA SECCIÓN DE PERFIL
  profileSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLight: {
    backgroundColor: '#6366F1',
  },
  avatarDark: {
    backgroundColor: '#4F46E5',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  editIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#6366F1',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  userRole: {
    fontSize: 12,
    fontWeight: '600',
  },
  roleLight: {
    color: '#6366F1',
  },
  roleDark: {
    color: '#818CF8',
  },
  darkText: {
    color: '#ffffff',
  },
  // SECCIÓN DE NAVEGACIÓN
  navigationSection: {
    marginTop: 10,
  },
  drawerLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  // SECCIÓN DE CONFIGURACIÓN
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
    opacity: 0.7,
  },
  themeSwitchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  themeLabel: {
    fontSize: 16,
  },
  // SECCIÓN INFERIOR
  bottomSection: {
    marginTop: 'auto',
    marginBottom: 20,
  },
  logoutLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#EF4444',
  },
});