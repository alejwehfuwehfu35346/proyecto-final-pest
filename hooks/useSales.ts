import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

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

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  stock: number;
}

const SALES_STORAGE_KEY = 'store_sales';
const PRODUCTS_STORAGE_KEY = 'store_products';

export const useSales = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);


  const loadData = async () => {
    try {
      const [storedSales, storedProducts] = await Promise.all([
        AsyncStorage.getItem(SALES_STORAGE_KEY),
        AsyncStorage.getItem(PRODUCTS_STORAGE_KEY)
      ]);

      if (storedSales) {
        setSales(JSON.parse(storedSales));
      }
      
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      }
    } catch (error) {
      console.log('Error cargando datos de ventas:', error);
    } finally {
      setLoading(false);
    }
  };


  const saveSale = async (sale: Omit<Sale, 'id' | 'date'>) => {
    try {
      const newSale: Sale = {
        ...sale,
        id: Date.now().toString(),
        date: new Date().toISOString()
      };

      const newSales = [...sales, newSale];
      setSales(newSales);
      await AsyncStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(newSales));
      return true;
    } catch (error) {
      console.log('Error guardando venta:', error);
      return false;
    }
  };


  const saveProducts = async (newProducts: Product[]) => {
    try {
      setProducts(newProducts);
      await AsyncStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(newProducts));
      return true;
    } catch (error) {
      console.log('Error guardando productos:', error);
      return false;
    }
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
    loadData();
  }, []);

  return {
    sales,
    products,
    loading,
    saveSale,
    saveProducts,
    getSalesStats,
    loadData
  };
};