import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';


export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  stock: number;
}

export interface Sale {
  id: string;
  user_id: string;
  product_id: number;
  product_name: string;
  quantity: number;
  total_price: number;
  date: string;
  status: 'completed';
}

const STORAGE_KEYS = {
  SALES: 'store_sales',
  PRODUCTS: 'store_products',
  CART: 'store_cart'
};

export const useStore = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<{product: Product; quantity: number}[]>([]);
  const [loading, setLoading] = useState(true);


  const loadAllData = async () => {
    try {
      const [storedSales, storedProducts, storedCart] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SALES),
        AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS),
        AsyncStorage.getItem(STORAGE_KEYS.CART)
      ]);

      if (storedSales) setSales(JSON.parse(storedSales));
      if (storedProducts) setProducts(JSON.parse(storedProducts));
      if (storedCart) setCart(JSON.parse(storedCart));
      
    } catch (error) {
      console.log('Error cargando datos de la tienda:', error);
    } finally {
      setLoading(false);
    }
  };


  const saveSale = async (saleData: Omit<Sale, 'id' | 'date'>) => {
    try {
      const newSale: Sale = {
        ...saleData,
        id: Date.now().toString(),
        date: new Date().toISOString()
      };

      const newSales = [...sales, newSale];
      setSales(newSales);
      await AsyncStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(newSales));
      return true;
    } catch (error) {
      console.log('Error guardando venta:', error);
      return false;
    }
  };


  const saveProducts = async (newProducts: Product[]) => {
    try {
      setProducts(newProducts);
      await AsyncStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(newProducts));
      return true;
    } catch (error) {
      console.log('Error guardando productos:', error);
      return false;
    }
  };


  const saveCart = async (newCart: {product: Product; quantity: number}[]) => {
    try {
      setCart(newCart);
      await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(newCart));
      return true;
    } catch (error) {
      console.log('Error guardando carrito:', error);
      return false;
    }
  };


  const addToCart = async (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    let newCart;

    if (existingItem) {
      newCart = cart.map(item =>
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      newCart = [...cart, { product, quantity: 1 }];
    }

    await saveCart(newCart);
    return true;
  };


  const updateCartQuantity = async (productId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      const newCart = cart.filter(item => item.product.id !== productId);
      await saveCart(newCart);
      return;
    }

    const newCart = cart.map(item =>
      item.product.id === productId 
        ? { ...item, quantity: newQuantity }
        : item
    );

    await saveCart(newCart);
  };


  const removeFromCart = async (productId: number) => {
    const newCart = cart.filter(item => item.product.id !== productId);
    await saveCart(newCart);
  };


  const clearCart = async () => {
    await saveCart([]);
  };


  const getSalesStats = () => {
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total_price, 0);
    const totalItemsSold = sales.reduce((sum, sale) => sum + sale.quantity, 0);
    

    const productSales: {[key: string]: { product: string, quantity: number, revenue: number }} = {};
    sales.forEach(sale => {
      if (!productSales[sale.product_id]) {
        productSales[sale.product_id] = {
          product: sale.product_name,
          quantity: 0,
          revenue: 0
        };
      }
      productSales[sale.product_id].quantity += sale.quantity;
      productSales[sale.product_id].revenue += sale.total_price;
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      totalSales,
      totalRevenue,
      totalItemsSold,
      topProducts
    };
  };


  useEffect(() => {
    loadAllData();
  }, []);

  return {

    sales,
    products,
    cart,
    loading,
    

    saveSale,
    saveProducts,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    getSalesStats,
    loadAllData
  };
};