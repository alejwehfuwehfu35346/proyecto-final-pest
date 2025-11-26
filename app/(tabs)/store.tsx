import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Product, useStore } from '@/hooks/useStore';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


const defaultImage = require('@/assets/images/d1.png');


const r1 = require('@/assets/images/r1.jpg');
const r2 = require('@/assets/images/r2.jpg');
const r3 = require('@/assets/images/r3.jpg');
const r4 = require('@/assets/images/r4.jpg');
const r5 = require('@/assets/images/r5.jpg');
const r6 = require('@/assets/images/r6.jpg');
const r7 = require('@/assets/images/r7.jpg');
const r8 = require('@/assets/images/r8.jpg');


const j1 = require('@/assets/images/j1.jpg');
const j2 = require('@/assets/images/j2.jpg');
const j3 = require('@/assets/images/j3.jpg');
const j4 = require('@/assets/images/j4.jpg');
const j5 = require('@/assets/images/j5.jpg');
const j6 = require('@/assets/images/j6.jpg');
const j7 = require('@/assets/images/j7.jpg');
const j8 = require('@/assets/images/j8.jpg');
const j9 = require('@/assets/images/j9.jpg');
const j10 = require('@/assets/images/j10.jpg');
const j11 = require('@/assets/images/j11.jpg');
const j12 = require('@/assets/images/j12.jpg');
const j13 = require('@/assets/images/j13.jpg');


const c1 = require('@/assets/images/c1.webp');
const c2 = require('@/assets/images/c2.webp');
const c3 = require('@/assets/images/c3.webp');
const c4 = require('@/assets/images/c4.webp');
const c5 = require('@/assets/images/c5.webp');
const c6 = require('@/assets/images/c6.webp');
const c7 = require('@/assets/images/c7.webp');
const c8 = require('@/assets/images/c8.webp');


const a1 = require('@/assets/images/a1.jpg');
const a2 = require('@/assets/images/a2.jpg');
const a3 = require('@/assets/images/a3.jpg');
const a4 = require('@/assets/images/a4.jpg');
const a5 = require('@/assets/images/a5.jpg');
const a6 = require('@/assets/images/a6.jpg');
const a7 = require('@/assets/images/a7.jpg');
const a8 = require('@/assets/images/a8.jpg');
const a9 = require('@/assets/images/a9.jpg');
const a10 = require('@/assets/images/a10.jpg');

export default function StoreScreen() {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  const { category } = useLocalSearchParams();
  
  const { 
    products, 
    cart, 
    loading, 
    saveSale, 
    saveProducts, 
    addToCart, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart 
  } = useStore();
  
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const fadeAnim = useState(new Animated.Value(0))[0];


  const categoryConfig = {
    'ropa': {
      name: '👕 Ropa y Accesorios',
      images: [r1, r2, r3, r4, r5, r6, r7, r8],
      names: [
        'Abrigo Elegante para Perro',
        'Chaleco Impermeable',
        'Vestido de Fiesta',
        'Suéter de Lana',
        'Bandana Estampada', 
        'Collar con Placa',
        'Arnés Ajustable',
        'Camiseta Deportiva'
      ],
      prices: [120, 95, 110, 85, 25, 45, 75, 65]
    },
    'juguetes': {
      name: '🎮 Juguetes y Entretenimiento',
      images: [j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12, j13],
      names: [
        'Pelota con Sonido',
        'Hueso de Goma Dura',
        'Peluche Squeaker',
        'Frisbee Volador',
        'Juguete Interactivo',
        'Cuerda para Jalar',
        'Puzzle de Comida',
        'Ratón de Juguete',
        'Anillo Flotante',
        'Pelota con Luz',
        'Juguete Dental',
        'Peluche con Chirpía',
        'Rascador para Gato'
      ],
      prices: [35, 28, 42, 38, 55, 22, 68, 30, 40, 48, 32, 45, 85]
    },
    'comida': {
      name: '🍖 Comida y Snacks',
      images: [c1, c2, c3, c4, c5, c6, c7, c8],
      names: [
        'Pollo con Arroz',
        'Salmón y Vegetales', 
        'Cordero y Cereales',
        'Pescado Blanco',
        'Pavo y Boniato',
        'Pollo y Calabaza',
        'Salmón con Quinoa',
        'Cordero y Arroz'
      ],
      prices: [45, 52, 58, 48, 55, 42, 65, 60]
    },
    'higiene': {
      name: '🧴 Higiene y Aseo',
      images: [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10],
      names: [
        'Shampoo Hidratante',
        'Acondicionador Suave',
        'Cepillo Antienredos',
        'Cortauñas Profesional',
        'Limpiador de Oídos',
        'Pasta Dental',
        'Cepillo de Dientes',
        'Desodorante en Spray',
        'Toallitas Húmedas',
        'Talco Fresco'
      ],
      prices: [42, 38, 28, 35, 25, 32, 18, 40, 22, 30]
    }
  };

  const currentCategory = categoryConfig[category as keyof typeof categoryConfig];


  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };


  const showSuccessMessage = (message: string) => {
    setToastMessage(message);
    setShowSuccessToast(true);
    
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      setShowSuccessToast(false);
    });
  };


  const getProductImage = (imageIndex: number) => {
    return currentCategory?.images[imageIndex] || defaultImage;
  };

  useEffect(() => {
    loadProducts();
  }, [category]);

  const loadProducts = async () => {
    try {

      const existingProducts = products.filter(p => p.category === category);
      if (existingProducts.length > 0) {
        setLocalProducts(existingProducts);
        return;
      }


      if (currentCategory) {
        const simulatedProducts: Product[] = currentCategory.images.map((_, index) => ({
          id: Date.now() + index,
          name: currentCategory.names[index] || `Producto ${index + 1}`,
          description: `Producto de alta calidad para tu mascota. ${currentCategory.name}`,
          price: currentCategory.prices[index] || 30,
          category: category as string,
          image_url: `image_${index}`,
          stock: Math.floor(Math.random() * 20) + 5
        }));

        setLocalProducts(simulatedProducts);
        

        const allProducts = [...products, ...simulatedProducts];
        await saveProducts(allProducts);
      }
      
    } catch (error) {
      console.error('Error loading products:', error);
      Alert.alert('Error', 'No se pudieron cargar los productos');
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (product.stock === 0) {
      Alert.alert('Producto agotado', 'Este producto no está disponible');
      return;
    }

    const success = await addToCart(product);
    if (success) {
      Alert.alert(' Agregado', `${product.name} agregado al carrito`);
    }
  };

  const handleUpdateQuantity = async (productId: number, newQuantity: number) => {
    const product = cart.find(item => item.product.id === productId)?.product;
    if (product && newQuantity > product.stock) {
      Alert.alert('Stock insuficiente', 'No hay suficiente stock disponible');
      return;
    }
    
    await updateCartQuantity(productId, newQuantity);
  };

  const handleRemoveFromCart = async (productId: number) => {
    await removeFromCart(productId);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };


  const handleBuyCart = async () => {
    if (!user) {
      Alert.alert('Error', 'Debes iniciar sesión para comprar');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos al carrito antes de comprar');
      return;
    }

    try {

      for (const item of cart) {
        const success = await saveSale({
          user_id: user.id,
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          total_price: item.product.price * item.quantity,
          status: 'completed'
        });

        if (!success) {
          throw new Error('Error al guardar la venta');
        }


        setLocalProducts(prevProducts =>
          prevProducts.map(p =>
            p.id === item.product.id ? { ...p, stock: p.stock - item.quantity } : p
          )
        );
      }


      showSuccessMessage(`🎉 Compra exitosa! ${getTotalCartItems()} productos`);
      
      await clearCart();
      setShowCartModal(false);

    } catch (error) {
      console.error('Error buying cart:', error);
      Alert.alert('Error', 'No se pudo completar la compra');
    }
  };


  const handleBuyProduct = async (product: Product) => {
    if (!user) {
      Alert.alert('Error', 'Debes iniciar sesión para comprar');
      return;
    }

    if (product.stock === 0) {
      Alert.alert('Producto agotado', 'Este producto no está disponible');
      return;
    }

    try {
      const success = await saveSale({
        user_id: user.id,
        product_id: product.id,
        product_name: product.name,
        quantity: 1,
        total_price: product.price,
        status: 'completed'
      });

      if (!success) {
        throw new Error('Error al guardar la venta');
      }

   
      showSuccessMessage('🎉 Compra exitosa!');


      setLocalProducts(prevProducts =>
        prevProducts.map(p =>
          p.id === product.id ? { ...p, stock: p.stock - 1 } : p
        )
      );

    } catch (error) {
      console.error('Error buying product:', error);
      Alert.alert('Error', 'No se pudo completar la compra');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? colors.background : '#F8FAFC' }]}>
        <View style={[styles.header, { 
          backgroundColor: isDark ? colors.primary : '#6366F1',
          paddingTop: 60,
          paddingBottom: 30,
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30,
        }]}>
          <View style={styles.headerContent}>
            <View style={styles.logoContainer}>
              <View style={[styles.pawIcon, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)' }]}>
                <Text style={styles.pawText}>🛍️</Text>
              </View>
              <Text style={[styles.title, { color: isDark ? colors.text : 'white' }]}>
                {currentCategory?.name || 'Tienda Luna'}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isDark ? colors.primary : '#6366F1'} />
          <Text style={[styles.loadingText, { color: isDark ? colors.text : '#6B7280' }]}>
            Cargando productos...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.background : '#F8FAFC' }]}>
      

      {showSuccessToast && (
        <Animated.View 
          style={[
            styles.successToast,
            { 
              opacity: fadeAnim,
              backgroundColor: isDark ? '#10B981' : '#10B981',
              transform: [{
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-50, 0]
                })
              }]
            }
          ]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}


      <Modal
        visible={showCartModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCartModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: isDark ? colors.background : 'white' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: isDark ? colors.text : '#1F2937' }]}>
                🛒 Mi Carrito ({getTotalCartItems()})
              </Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowCartModal(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.cartList}>
              {cart.length === 0 ? (
                <View style={styles.emptyCart}>
                  <Text style={[styles.emptyCartText, { color: isDark ? colors.text : '#6B7280' }]}>
                    Tu carrito está vacío
                  </Text>
                  <Text style={[styles.emptyCartSubtext, { color: isDark ? colors.text : '#9CA3AF' }]}>
                    Agrega algunos productos increíbles
                  </Text>
                </View>
              ) : (
                cart.map((item) => (
                  <View key={item.product.id} style={[styles.cartItem, { 
                    backgroundColor: isDark ? colors.background : '#F8FAFC',
                    borderColor: isDark ? colors.border : '#E5E7EB'
                  }]}>
                    <Image 
                      source={getProductImage(
                        currentCategory?.images.findIndex((_, idx) => 
                          currentCategory.names[idx] === item.product.name
                        ) || 0
                      )}
                      style={styles.cartItemImage}
                      resizeMode="cover"
                    />
                    <View style={styles.cartItemInfo}>
                      <Text style={[styles.cartItemName, { color: isDark ? colors.text : '#1F2937' }]}>
                        {item.product.name}
                      </Text>
                      <Text style={[styles.cartItemPrice, { color: isDark ? colors.primary : '#6366F1' }]}>
                        {item.product.price} Bs x {item.quantity} = {item.product.price * item.quantity} Bs
                      </Text>
                      <Text style={[
                        styles.stockText, 
                        { color: item.product.stock < 3 ? '#EF4444' : 
                          item.product.stock < 5 ? '#F59E0B' : '#059669' }
                      ]}>
                        📦 Stock: {item.product.stock}
                      </Text>
                    </View>
                    <View style={styles.cartItemActions}>
                      <TouchableOpacity 
                        style={styles.quantityButton}
                        onPress={() => handleUpdateQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Text style={styles.quantityButtonText}>-</Text>
                      </TouchableOpacity>
                      <Text style={[styles.quantityText, { color: isDark ? colors.text : '#1F2937' }]}>
                        {item.quantity}
                      </Text>
                      <TouchableOpacity 
                        style={[
                          styles.quantityButton,
                          item.quantity >= item.product.stock && styles.disabledButton
                        ]}
                        onPress={() => handleUpdateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Text style={[
                          styles.quantityButtonText,
                          item.quantity >= item.product.stock && { color: '#9CA3AF' }
                        ]}>+</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.removeButton}
                        onPress={() => handleRemoveFromCart(item.product.id)}
                      >
                        <Text style={styles.removeButtonText}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>

            {cart.length > 0 && (
              <View style={styles.cartFooter}>
                <View style={styles.totalContainer}>
                  <Text style={[styles.totalLabel, { color: isDark ? colors.text : '#1F2937' }]}>
                    Total a pagar:
                  </Text>
                  <Text style={[styles.totalAmount, { color: isDark ? colors.primary : '#6366F1' }]}>
                    {getCartTotal()} Bs
                  </Text>
                </View>
                <TouchableOpacity 
                  style={[styles.checkoutButton, { backgroundColor: isDark ? '#10B981' : '#10B981' }]}
                  onPress={handleBuyCart}
                >
                  <Text style={styles.checkoutButtonText}>💰 Comprar Todo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>


      <View style={[styles.header, { 
        backgroundColor: isDark ? colors.primary : '#6366F1',
        paddingTop: 60,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
      }]}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={[styles.pawIcon, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.2)' }]}>
              <Text style={styles.pawText}>🛍️</Text>
            </View>
            <Text style={[styles.title, { color: isDark ? colors.text : 'white' }]}>
              {currentCategory?.name || 'Tienda Luna'}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.cartIcon}
            onPress={() => setShowCartModal(true)}
          >
            <Text style={[styles.cartText, { color: isDark ? colors.text : 'white' }]}>
              🛒 {getTotalCartItems() > 0 ? getTotalCartItems() : ''}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.subtitle, { color: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.9)' }]}>
          {localProducts.length} productos disponibles
        </Text>
      </View>


      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.productsGrid}>
          {localProducts.map((product, index) => (
            <View key={product.id} style={[styles.productCard, { 
              backgroundColor: isDark ? colors.card : 'white',
              borderColor: isDark ? colors.border : '#F3F4F6'
            }]}>
              <Image 
                source={getProductImage(index)}
                style={styles.productImage}
                resizeMode="cover"
              />
              
              <View style={styles.productInfo}>
                <Text style={[styles.productName, { color: isDark ? colors.text : '#1F2937' }]} numberOfLines={2}>
                  {product.name}
                </Text>
                <Text style={[styles.productDescription, { color: isDark ? colors.text : '#6B7280' }]} numberOfLines={2}>
                  {product.description}
                </Text>
                
                <View style={styles.priceContainer}>
                  <Text style={[styles.priceText, { color: isDark ? colors.primary : '#6366F1' }]}>{product.price} Bs</Text>
                  <Text style={[
                    styles.stockText,
                    { color: product.stock === 0 ? '#EF4444' : 
                      product.stock < 3 ? '#F59E0B' : '#059669' }
                  ]}>
                    {product.stock > 0 ? `📦 ${product.stock} disponibles` : ' Agotado'}
                  </Text>
                </View>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={[styles.cartButton, { backgroundColor: isDark ? colors.primary : '#6366F1' }]}
                    onPress={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                  >
                    <Text style={styles.buttonText}>
                      {product.stock > 0 ? '🛒 Carrito' : 'Agotado'}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.buyButton, 
                      { backgroundColor: isDark ? '#10B981' : '#10B981' },
                      product.stock === 0 && styles.disabledButton
                    ]}
                    onPress={() => handleBuyProduct(product)}
                    disabled={product.stock === 0}
                  >
                    <Text style={styles.buttonText}>
                      {product.stock > 0 ? '💰 Comprar' : 'Agotado'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {localProducts.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyIcon, { color: isDark ? colors.text : '#6B7280' }]}>📦</Text>
            <Text style={[styles.emptyText, { color: isDark ? colors.text : '#6B7280' }]}>
              No hay productos en esta categoría
            </Text>
            <Text style={[styles.emptySubtext, { color: isDark ? colors.text : '#9CA3AF' }]}>
              Prueba con otra categoría
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  successToast: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  toastText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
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
  cartIcon: {
    padding: 10,
  },
  cartText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    marginBottom: 16,
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
  },
  productImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 8,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 12,
    marginBottom: 8,
    lineHeight: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  cartButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  buyButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  cartList: {
    maxHeight: 400,
    padding: 20,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  cartItemImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cartItemPrice: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    padding: 5,
  },
  removeButtonText: {
    fontSize: 16,
  },
  emptyCart: {
    alignItems: 'center',
    padding: 40,
  },
  emptyCartText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  emptyCartSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  cartFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});