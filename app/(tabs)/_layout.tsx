import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { TouchableOpacity } from 'react-native';

export default function TabsLayout() {
  const { appUser } = useAuth();
  const { colors, isDark } = useTheme();

  if (appUser && appUser.role === 'admin') {
    return <Redirect href="/(admin)" />;
  }

  return (
    <Tabs screenOptions={{ 
      headerShown: true,
      tabBarStyle: {
        backgroundColor: isDark ? colors.card : '#f5f5f5',
      },
      tabBarActiveTintColor: isDark ? colors.primary : '#007AFF',
      tabBarInactiveTintColor: isDark ? colors.text : '#8E8E93',
      headerStyle: {
        backgroundColor: isDark ? colors.card : 'white',
      },
      headerTintColor: isDark ? colors.text : 'black'
    }}>
      <Tabs.Screen
        name="index"
        options={({ navigation }) => ({
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
          headerLeft: () => (
            <TouchableOpacity 
              style={{ marginLeft: 15 }}
              onPress={() => navigation.toggleDrawer()}
            >
              <Ionicons name="menu" size={24} color={isDark ? colors.primary : '#007AFF'} />
            </TouchableOpacity>
          ),
        })}
      />
      <Tabs.Screen
        name="pets-list"
        options={{
          title: 'Mascotas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="appointments-list"
        options={{
          title: 'Citas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-pet"
        options={{
          title: 'Agregar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-appointment"
        options={{
          title: 'Cita Nueva',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="medical" size={size} color={color} />
          ),
        }}
      />
      
      <Tabs.Screen
        name="store"
        options={{
          title: 'Tienda',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}