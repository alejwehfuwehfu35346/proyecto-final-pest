import { useStore } from '@/hooks/useStore';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SalesScreen() {
  const { sales, loading, getSalesStats } = useStore();
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const stats = getSalesStats();


  const filteredSales = sales.filter(sale => {
    const saleDate = new Date(sale.date);
    const now = new Date();
    
    switch (filter) {
      case 'today':
        return saleDate.toDateString() === now.toDateString();
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return saleDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return saleDate >= monthAgo;
      default:
        return true;
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `${amount} Bs`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Cargando ventas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>📊 Ventas y Reportes</Text>
        <Text style={styles.subtitle}>Resumen de ventas de la tienda</Text>

        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Filtrar por período:</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.filterButtons}
            contentContainerStyle={styles.filterButtonsContent}
          >
            {(['all', 'today', 'week', 'month'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.filterButton,
                  filter === period && styles.filterButtonActive
                ]}
                onPress={() => setFilter(period)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filter === period && styles.filterButtonTextActive
                ]}>
                  {period === 'all' ? 'Todas' : 
                   period === 'today' ? 'Hoy' :
                   period === 'week' ? 'Semana' : 'Mes'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>


        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.salesCard]}>
            <Text style={styles.statNumber}>{filteredSales.length}</Text>
            <Text style={styles.statLabel}>Ventas</Text>
            <Text style={styles.statSubtitle}>Período seleccionado</Text>
          </View>

          <View style={[styles.statCard, styles.revenueCard]}>
            <Text style={styles.statNumber}>
              {formatCurrency(filteredSales.reduce((sum, sale) => sum + sale.total_price, 0))}
            </Text>
            <Text style={styles.statLabel}>Ingresos</Text>
            <Text style={styles.statSubtitle}>Total generado</Text>
          </View>

          <View style={[styles.statCard, styles.productsCard]}>
            <Text style={styles.statNumber}>
              {filteredSales.reduce((sum, sale) => sum + sale.quantity, 0)}
            </Text>
            <Text style={styles.statLabel}>Productos</Text>
            <Text style={styles.statSubtitle}>Unidades vendidas</Text>
          </View>
        </View>


        <Text style={styles.sectionTitle}>🏆 Productos Más Vendidos</Text>
        <View style={styles.topProducts}>
          {stats.topProducts.length === 0 ? (
            <Text style={styles.emptyText}>No hay ventas registradas</Text>
          ) : (
            stats.topProducts.map((product, index) => (
              <View key={index} style={styles.topProductCard}>
                <View style={styles.productRank}>
                  <Text style={styles.rankText}>#{index + 1}</Text>
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.product}</Text>
                  <Text style={styles.productStats}>
                    {product.quantity} unidades • {formatCurrency(product.revenue)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>


        <Text style={styles.sectionTitle}>📋 Historial de Ventas</Text>
        <View style={styles.salesListContainer}>
          {filteredSales.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No hay ventas en este período</Text>
            </View>
          ) : (
            filteredSales.map((sale) => (
              <View key={sale.id} style={styles.saleCard}>
                <View style={styles.saleHeader}>
                  <Text style={styles.productName}>{sale.product_name}</Text>
                  <Text style={styles.salePrice}>{formatCurrency(sale.total_price)}</Text>
                </View>
                <View style={styles.saleDetails}>
                  <Text style={styles.saleDetail}>Cantidad: {sale.quantity}</Text>
                  <Text style={styles.saleDetail}>Precio unitario: {formatCurrency(sale.total_price / sale.quantity)}</Text>
                  <Text style={styles.saleDate}>{formatDate(sale.date)}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userId}>Usuario: {sale.user_id.substring(0, 8)}...</Text>
                </View>
              </View>
            ))
          )}
        </View>


        <View style={styles.totalSummary}>
          <Text style={styles.totalText}>
            Total General: {stats.totalSales} ventas • {formatCurrency(stats.totalRevenue)} • {stats.totalItemsSold} productos
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40, 
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    color: '#6b7280',
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    color: '#6b7280',
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  filterButtons: {
    flexDirection: 'row',
  },
  filterButtonsContent: {
    paddingHorizontal: 2,
  },
  filterButton: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  salesCard: {
    borderTopWidth: 4,
    borderTopColor: '#6366F1',
  },
  revenueCard: {
    borderTopWidth: 4,
    borderTopColor: '#10B981',
  },
  productsCard: {
    borderTopWidth: 4,
    borderTopColor: '#F59E0B',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 10,
    color: '#9ca3af',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  topProducts: {
    marginBottom: 25,
  },
  topProductCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productRank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  productStats: {
    fontSize: 12,
    color: '#6b7280',
  },
  salesListContainer: {
    marginBottom: 15,
    minHeight: 200,
  },
  saleCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  saleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  salePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  saleDetails: {
    marginBottom: 8,
  },
  saleDetail: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  saleDate: {
    fontSize: 11,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  userInfo: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 8,
  },
  userId: {
    fontSize: 11,
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  totalSummary: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 20,
  },
  totalText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
});