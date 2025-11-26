import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Link, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const { signOut, user, appUser } = useAuth(); // ✅ Agregado appUser
  const { isDark, colors } = useTheme();
  const [showStoreMenu, setShowStoreMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const router = useRouter();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const handleLogout = async () => {
    console.log('Intentando cerrar sesión...');
    try {
      await signOut();
      Alert.alert('Éxito', 'Sesión cerrada correctamente');
    } catch (error) {
      Alert.alert('Error', 'Error al cerrar sesión');
    }
  };

  const toggleStoreMenu = () => {
    setShowStoreMenu(!showStoreMenu);
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  // ✅ FUNCIONES ACTUALIZADAS PARA USAR appUser
  const getInitial = () => {
    if (appUser?.name) {
      return appUser.name.charAt(0).toUpperCase();
    }
    return user?.email ? user.email.charAt(0).toUpperCase() : 'U';
  };

  const getInitials = () => {
    if (appUser?.name) {
      return appUser.name
        .split(' ')
        .map((word: string) => word.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user?.email?.charAt(0).toUpperCase() || 'U';
  };

  const getUserName = () => {
    return appUser?.name || user?.email?.split('@')[0] || 'Usuario';
  };

  const getFullUserName = () => {
    return appUser?.name || user?.email?.split('@')[0] || 'Usuario Luna';
  };

  const dynamicStyles = {
    container: {
      ...styles.container,
      backgroundColor: isDark ? colors.background : '#FFFFFF'
    },
    profileMenu: {
      ...styles.profileMenu,
      backgroundColor: isDark ? colors.card : 'white'
    },
    header: {
      ...styles.header,
      backgroundColor: isDark ? colors.primary : '#6366F1',
      shadowColor: isDark ? colors.primary : '#6366F1',
    },
    heroSection: {
      ...styles.heroSection,
      backgroundColor: isDark ? colors.card : '#F8FAFC'
    },
    actionCard: {
      ...styles.actionCard,
      backgroundColor: isDark ? colors.card : 'white'
    },
    storeSection: {
      ...styles.storeSection,
      backgroundColor: isDark ? colors.card : 'white'
    },
    storeMenu: {
      ...styles.storeMenu,
      backgroundColor: isDark ? colors.background : '#F8FAFC'
    },
    galleryCard: {
      ...styles.galleryCard,
      backgroundColor: isDark ? colors.card : 'white'
    },
    galleryOverlay: {
      ...styles.galleryOverlay,
      backgroundColor: isDark ? colors.card : 'white'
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
  const borderColor = isDark ? colors.border : '#F3F4F6';

  const headerTextColor = isDark ? colors.text : 'white';
  const headerSubtitleColor = isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.9)';

  return (
    <View style={dynamicStyles.container}>
      {showProfileMenu && (
        <TouchableOpacity 
          style={styles.overlay}
          onPress={() => setShowProfileMenu(false)}
          activeOpacity={1}
        />
      )}

      {showProfileMenu && (
        <Animated.View 
          style={[
            dynamicStyles.profileMenu,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.profileInfo}>
            {/* ✅ AVATAR ACTUALIZADO - USA appUser.avatar_url */}
            {appUser?.avatar_url ? (
              <Image 
                source={{ uri: appUser.avatar_url }} 
                style={[styles.avatar, styles.avatarImage]}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarLarge]}>
                <Text style={styles.avatarTextLarge}>{getInitials()}</Text>
              </View>
            )}
            <Text style={[styles.userName, { color: textColorDark }]}>{getFullUserName()}</Text>
            <Text style={[styles.userEmail, { color: textColorGray }]}>{user?.email}</Text>
            <Text style={[styles.userRole, { color: textColorGray }]}>
              {appUser?.role === 'admin' ? '👑 Administrador' : '👤 Usuario'}
            </Text>
          </View>
          
          <View style={[styles.profileDivider, { backgroundColor: borderColor }]} />
          
          <TouchableOpacity 
            style={styles.logoutMenuButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutMenuText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View 
          style={[
            dynamicStyles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.logoContainer}>
              <View style={dynamicStyles.pawIcon}>
                <Text style={styles.pawText}>🐾</Text>
              </View>
              <Text style={[styles.title, { color: headerTextColor }]}>Luna</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.profileButton}
              onPress={toggleProfileMenu}
            >
              {/* ✅ AVATAR EN HEADER ACTUALIZADO - USA appUser.avatar_url */}
              {appUser?.avatar_url ? (
                <Image 
                  source={{ uri: appUser.avatar_url }} 
                  style={[styles.avatar, styles.avatarImage]}
                />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{getInitial()}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.subtitle, { color: headerSubtitleColor }]}>Cuidado premium para tu mejor amigo</Text>
        </Animated.View>

        <Animated.View 
          style={[
            dynamicStyles.heroSection,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <Image 
            source={require('@/assets/images/d1.png')} 
            style={styles.heroImage}
            resizeMode="contain"
          />
          <View style={styles.heroContent}>
            <Text style={[styles.heroTitle, { color: textColorDark }]}>Bienvenido a Luna</Text>
            <Text style={[styles.heroSubtitle, { color: textColorGray }]}>Donde cada mascota recibe amor y cuidado excepcional</Text>
          </View>
        </Animated.View>

        <View style={styles.actionsGrid}>
          <Link href="/add-pet" asChild>
            <TouchableOpacity style={dynamicStyles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#FF6B6B' }]}>
                <Text style={styles.actionIconText}>+</Text>
              </View>
              <Text style={[styles.actionText, { color: textColorMedium }]}>Agregar Mascota</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/pets-list" asChild>
            <TouchableOpacity style={dynamicStyles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#4ECDC4' }]}>
                <Text style={styles.actionIconText}>📋</Text>
              </View>
              <Text style={[styles.actionText, { color: textColorMedium }]}>Ver Mascotas</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/add-appointment" asChild>
            <TouchableOpacity style={dynamicStyles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#45B7D1' }]}>
                <Text style={styles.actionIconText}>📅</Text>
              </View>
              <Text style={[styles.actionText, { color: textColorMedium }]}>Agendar Cita</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/appointments-list" asChild>
            <TouchableOpacity style={dynamicStyles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: '#96CEB4' }]}>
                <Text style={styles.actionIconText}>👁️</Text>
              </View>
              <Text style={[styles.actionText, { color: textColorMedium }]}>Ver Citas</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={dynamicStyles.storeSection}>
          <View style={styles.storeHeader}>
            <Text style={[styles.sectionTitle, { color: textColorDark }]}>🛍️ Tienda Luna</Text>
            <TouchableOpacity 
              style={styles.storeToggle}
              onPress={toggleStoreMenu}
            >
              <Text style={styles.storeToggleText}>
                {showStoreMenu ? '▲ Ocultar' : '▼ Ver Categorías'}
              </Text>
            </TouchableOpacity>
          </View>

          {showStoreMenu && (
            <Animated.View 
              style={[
                dynamicStyles.storeMenu,
                {
                  opacity: fadeAnim,
                }
              ]}
            >
              <TouchableOpacity 
                style={styles.storeItem}
                onPress={() => router.push('/store?category=ropa')}
              >
                <Text style={[styles.storeItemText, { color: textColorMedium }]}>👕 Ropa y Accesorios</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.storeItem}
                onPress={() => router.push('/store?category=juguetes')}
              >
                <Text style={[styles.storeItemText, { color: textColorMedium }]}>🎮 Juguetes y Entretenimiento</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.storeItem}
                onPress={() => router.push('/store?category=comida')}
              >
                <Text style={[styles.storeItemText, { color: textColorMedium }]}>🍖 Comida y Snacks</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.storeItem}
                onPress={() => router.push('/store?category=higiene')}
              >
                <Text style={[styles.storeItemText, { color: textColorMedium }]}>🧴 Higiene y Aseo</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

        <View style={styles.gallerySection}>
          <Text style={[styles.sectionTitle, { color: textColorDark }]}>Nuestros Servicios Premium</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gallery}>
            <View style={dynamicStyles.galleryCard}>
              <Image 
                source={require('@/assets/images/d2.png')} 
                style={styles.galleryImage}
                resizeMode="contain"
              />
              <View style={dynamicStyles.galleryOverlay}>
                <Text style={[styles.galleryCardTitle, { color: textColorDark }]}>Veterinaria</Text>
                <Text style={[styles.galleryCardText, { color: textColorGray }]}>Cuidado médico especializado</Text>
              </View>
            </View>
            
            <View style={dynamicStyles.galleryCard}>
              <Image 
                source={require('@/assets/images/d3.webp')} 
                style={styles.galleryImage}
                resizeMode="contain"
              />
              <View style={dynamicStyles.galleryOverlay}>
                <Text style={[styles.galleryCardTitle, { color: textColorDark }]}>Paseos</Text>
                <Text style={[styles.galleryCardText, { color: textColorGray }]}>Ejercicio y diversión</Text>
              </View>
            </View>
            
            <View style={dynamicStyles.galleryCard}>
              <Image 
                source={require('@/assets/images/d4.png')} 
                style={styles.galleryImage}
                resizeMode="contain"
              />
              <View style={dynamicStyles.galleryOverlay}>
                <Text style={[styles.galleryCardTitle, { color: textColorDark }]}>Estética</Text>
                <Text style={[styles.galleryCardText, { color: textColorGray }]}>Baño y grooming</Text>
              </View>
            </View>
            
            <View style={dynamicStyles.galleryCard}>
              <Image 
                source={require('@/assets/images/d5.png')} 
                style={styles.galleryImage}
                resizeMode="contain"
              />
              <View style={dynamicStyles.galleryOverlay}>
                <Text style={[styles.galleryCardTitle, { color: textColorDark }]}>Alimentación</Text>
                <Text style={[styles.galleryCardText, { color: textColorGray }]}>Nutrición balanceada</Text>
              </View>
            </View>

            <View style={dynamicStyles.galleryCard}>
              <Image 
                source={require('@/assets/images/d6.webp')} 
                style={styles.galleryImage}
                resizeMode="contain"
              />
              <View style={dynamicStyles.galleryOverlay}>
                <Text style={[styles.galleryCardTitle, { color: textColorDark }]}>Cuidado</Text>
                <Text style={[styles.galleryCardText, { color: textColorGray }]}>Atención personalizada</Text>
              </View>
            </View>
          </ScrollView>
        </View>

        <View style={styles.promoBanner}>
          <Image 
            source={require('@/assets/images/d1.png')} 
            style={styles.promoBackgroundImage}
            resizeMode="cover"
          />
          <View style={styles.promoOverlay}>
            <View style={styles.promoContent}>
              <Text style={styles.promoTitle}>¡Tu mascota te ama!</Text>
              <Text style={styles.promoText}>Dale el cuidado que se merece con nuestros servicios premium</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <Text style={styles.footerTitle}>Luna</Text>
            <Text style={styles.footerText}>
              Gracias por confiar en nosotros {getUserName()} 🐾
            </Text>
            <Text style={styles.footerSubtext}>
              Tu app de cuidado de mascotas favorita
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 999,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    zIndex: 100,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
    position: 'relative',
    zIndex: 101,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
    paddingHorizontal: 40,
  },
  profileButton: {
    padding: 5,
    zIndex: 102,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImage: {
    backgroundColor: 'transparent', // Para que no se vea el fondo verde cuando hay imagen
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 15,
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  avatarTextLarge: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  profileMenu: {
    position: 'absolute',
    top: 70,
    right: 20,
    borderRadius: 20,
    padding: 20,
    minWidth: 250,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    zIndex: 1000,
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 15,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
  },
  userRole: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  profileDivider: {
    height: 1,
    marginVertical: 15,
  },
  logoutMenuButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutMenuText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  heroSection: {
    margin: 20,
    borderRadius: 25,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  heroImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  heroContent: {
    padding: 25,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  actionIconText: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  storeSection: {
    margin: 20,
    padding: 25,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  storeToggle: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  storeToggleText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  storeMenu: {
    marginTop: 15,
    borderRadius: 15,
    padding: 5,
  },
  storeItem: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  storeItemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  gallerySection: {
    margin: 20,
    marginBottom: 10,
  },
  gallery: {
    marginTop: 15,
  },
  galleryCard: {
    marginRight: 20,
    width: 200,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  galleryImage: {
    width: '100%',
    height: 140,
  },
  galleryOverlay: {
    padding: 15,
  },
  galleryCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  galleryCardText: {
    fontSize: 12,
  },
  promoBanner: {
    margin: 20,
    borderRadius: 25,
    overflow: 'hidden',
    height: 180,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  promoBackgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  promoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(99, 102, 241, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  promoContent: {
    alignItems: 'center',
    padding: 20,
  },
  promoTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  promoText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    backgroundColor: '#1F2937',
    marginTop: 20,
    paddingVertical: 30,
  },
  footerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  footerText: {
    fontSize: 16,
    color: '#D1D5DB',
    textAlign: 'center',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});