import React, { useEffect } from 'react';
import { StyleSheet, View, ScrollView, Dimensions, Platform } from 'react-native';
import { Card, Text, Surface, Button, IconButton, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';

export default function DashboardScreen({ navigation }: any) {
  const { user, tables, orders, fetchTables, fetchOrders, logout } = usePosStore();
  const theme = useTheme();

  useEffect(() => {
    fetchTables();
    fetchOrders();
    const interval = setInterval(() => {
      fetchTables();
      fetchOrders();
    }, 5000); // Poll every 5s for live dashboard
    return () => clearInterval(interval);
  }, []);

  // Compute Stats
  const todayRevenue = orders
    .filter((o) => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + o.grandTotal, 0);

  const activeOrdersCount = orders.filter((o) => o.status !== 'COMPLETED').length;
  const availableTablesCount = tables.filter((t) => t.status === 'AVAILABLE').length;
  const preparingOrdersCount = orders.filter((o) => o.status === 'PREPARING').length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.username}>
            {user?.name} <Text style={styles.roleTag}>({user?.role})</Text>
          </Text>
        </View>
        <IconButton
          icon="logout"
          iconColor="#f43f5e"
          size={24}
          style={styles.logoutBtn}
          onPress={logout}
        />
      </View>

      {/* Grid of Stats Cards */}
      <View style={styles.statsGrid}>
        {/* Revenue */}
        <Surface style={[styles.statCard, { borderLeftColor: '#10b981' }]} elevation={2}>
          <View style={styles.statIconContainer}>
            <Ionicons name="cash-outline" size={24} color="#10b981" />
          </View>
          <Text style={styles.statLabel}>Today's Revenue</Text>
          <Text style={styles.statValue}>${todayRevenue.toFixed(2)}</Text>
        </Surface>

        {/* Active Orders */}
        <Surface style={[styles.statCard, { borderLeftColor: '#6366f1' }]} elevation={2}>
          <View style={styles.statIconContainer}>
            <Ionicons name="receipt-outline" size={24} color="#6366f1" />
          </View>
          <Text style={styles.statLabel}>Active Orders</Text>
          <Text style={styles.statValue}>{activeOrdersCount}</Text>
        </Surface>

        {/* Available Tables */}
        <Surface style={[styles.statCard, { borderLeftColor: '#38bdf8' }]} elevation={2}>
          <View style={styles.statIconContainer}>
            <Ionicons name="grid-outline" size={24} color="#38bdf8" />
          </View>
          <Text style={styles.statLabel}>Available Tables</Text>
          <Text style={styles.statValue}>
            {availableTablesCount} / {tables.length}
          </Text>
        </Surface>

        {/* Orders Preparing */}
        <Surface style={[styles.statCard, { borderLeftColor: '#f59e0b' }]} elevation={2}>
          <View style={styles.statIconContainer}>
            <Ionicons name="restaurant-outline" size={24} color="#f59e0b" />
          </View>
          <Text style={styles.statLabel}>Orders Preparing</Text>
          <Text style={styles.statValue}>{preparingOrdersCount}</Text>
        </Surface>
      </View>

      {/* Actions Section */}
      <Text style={styles.sectionTitle}>Operations</Text>
      <View style={styles.actionsGrid}>
        {/* View Tables Card */}
        {(user?.role === 'STAFF' || user?.role === 'ADMIN') && (
          <Card style={styles.actionCard} onPress={() => navigation.navigate('TableMap')}>
            <Card.Content style={styles.actionContent}>
              <View style={[styles.actionIconBg, { backgroundColor: '#38bdf820' }]}>
                <Ionicons name="map" size={32} color="#38bdf8" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Table Management</Text>
                <Text style={styles.actionDesc}>View tables layout and create orders</Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Kitchen Dashboard Card */}
        {(user?.role === 'KITCHEN' || user?.role === 'ADMIN' || user?.role === 'STAFF') && (
          <Card style={styles.actionCard} onPress={() => navigation.navigate('KitchenQueue')}>
            <Card.Content style={styles.actionContent}>
              <View style={[styles.actionIconBg, { backgroundColor: '#f59e0b20' }]}>
                <Ionicons name="flame" size={32} color="#f59e0b" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Kitchen Dashboard</Text>
                <Text style={styles.actionDesc}>Manage cooking queue and order states</Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Payment Processing Card */}
        {(user?.role === 'STAFF' || user?.role === 'ADMIN') && (
          <Card style={styles.actionCard} onPress={() => navigation.navigate('Checkout')}>
            <Card.Content style={styles.actionContent}>
              <View style={[styles.actionIconBg, { backgroundColor: '#10b98120' }]}>
                <Ionicons name="card" size={32} color="#10b981" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>Billing & Checkout</Text>
                <Text style={styles.actionDesc}>Open billing receipts and record checkout payments</Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* AI Insights Card */}
        {(user?.role === 'ADMIN') && (
          <Card style={styles.actionCard} onPress={() => navigation.navigate('AiInsights')}>
            <Card.Content style={styles.actionContent}>
              <View style={[styles.actionIconBg, { backgroundColor: '#a78bfa20' }]}>
                <Ionicons name="sparkles" size={32} color="#a78bfa" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionTitle}>AI Sales Insights</Text>
                <Text style={styles.actionDesc}>Generate performance optimizations from sales data</Text>
              </View>
            </Card.Content>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  welcome: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
  username: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginTop: 2,
  },
  roleTag: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  logoutBtn: {
    backgroundColor: '#f43f5e15',
    margin: 0,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: Platform.OS === 'web' && Dimensions.get('window').width > 768 ? 1 : undefined,
    width: Platform.OS === 'web' && Dimensions.get('window').width > 768 ? undefined : '47%',
    minWidth: 150,
    backgroundColor: '#151c2c',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#232d45',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0c0f17',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  actionsGrid: {
    gap: 16,
  },
  actionCard: {
    backgroundColor: '#151c2c',
    borderColor: '#232d45',
    borderWidth: 1,
    borderRadius: 16,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  actionIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  actionDesc: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    lineHeight: 16,
  },
});
