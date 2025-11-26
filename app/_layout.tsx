import CustomDrawerContent from '@/components/CustomDrawerContent';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { useRouter, useSegments } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function RootLayoutNav() {
  const { user, appUser, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    console.log(' Estado:', { 
      user: !!user, 
      appUser: !!appUser, 
      role: appUser?.role 
    });

    if (user && appUser) {
      if (appUser.role === 'admin') {
        console.log(' Redirigiendo a admin');
        router.replace('/(admin)');
      } else {
        console.log(' Redirigiendo a usuario normal');
        router.replace('/(tabs)');
      }
    } else if (!user) {
      console.log(' Redirigiendo a login');
      router.replace('/(auth)/login');
    }
  }, [user, appUser, loading]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Cargando...</Text>
      </View>
    );
  }

  
  if (user && appUser) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Drawer
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            headerShown: false,
            drawerStyle: {
              width: '70%',
            },
          }}
        >
          <Drawer.Screen
            name="(tabs)"
            options={{
              title: 'Inicio',
              headerShown: false,
            }}
          />
          <Drawer.Screen
            name="(admin)"
            options={{
              title: 'Admin',
              headerShown: false,
            }}
          />
        </Drawer>
      </GestureHandlerRootView>
    );
  }

  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          headerShown: false,
          drawerStyle: {
            width: '70%',
          },
        }}
      >
        <Drawer.Screen
          name="(auth)"
          options={{
            title: 'Autenticación',
            headerShown: false,
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </ThemeProvider>
  );
}