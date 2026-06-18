import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { Card, Text, Surface, Button, IconButton, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';
import { CustomerOrder, OrderStatus } from '../types';

export default function KitchenScreen() {
  const { orders, fetchOrders, updateOrderStatus, loading } = usePosStore();
  const [activeTab, setActiveTab] = useState<'ALL' | 'NEW' | 'PREPARING' | 'READY'>('ALL');

  useEffect(() => {
    // Fetch active kitchen orders
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders();
    }, 5000); // Poll every 5 seconds for kitchen updates
    return () => clearInterval(interval);
  }, []);

  const getFilteredOrders = () => {
    // We only display active non-completed kitchen orders
    const activeOrders = orders.filter((o) => o.status !== 'COMPLETED');
    if (activeTab === 'ALL') return activeOrders;
    return activeOrders.filter((o) => o.status === activeTab);
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'NEW': return '#6366f1';
      case 'PREPARING': return '#f59e0b';
      case 'READY': return '#10b981';
      default: return '#94a3b8';
    }
  };

  const renderKitchenCard = ({ item }: { item: CustomerOrder }) => {
    const statusColor = getStatusColor(item.status);
    const dateFormatted = new Date(item.createdAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <Surface style={styles.orderCard} elevation={2}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.orderNumber}>Order #{item.id}</Text>
            <Text style={styles.tableNumber}>{item.table ? item.table.tableNumber : 'Walk-In'}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.timeText}>{dateFormatted}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
              <Text style={[styles.statusBadgeText, { color: statusColor }]}>{item.status}</Text>
            </View>
          </View>
        </View>

        <Divider style={styles.cardDivider} />

        {/* Order Items */}
        <View style={styles.itemsList}>
          {item.orderItems.map((itemObj) => (
            <View key={itemObj.id} style={styles.itemRow}>
              <View style={styles.itemMain}>
                <Text style={styles.itemQty}>{itemObj.quantity}x</Text>
                <Text style={styles.itemName}>{itemObj.menuItem.name}</Text>
              </View>
              {itemObj.remark ? (
                <View style={styles.remarkContainer}>
                  <Ionicons name="chatbubble-ellipses-outline" size={12} color="#f59e0b" />
                  <Text style={styles.remarkText}>{itemObj.remark}</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>

        <Divider style={styles.cardDivider} />

        {/* Actions */}
        <View style={styles.cardActions}>
          {item.status === 'NEW' && (
            <Button
              mode="contained"
              buttonColor="#f59e0b"
              textColor="#fff"
              icon="fire"
              onPress={() => updateOrderStatus(item.id, 'PREPARING')}
              style={styles.actionBtn}
            >
              Start Cooking
            </Button>
          )}
          {item.status === 'PREPARING' && (
            <Button
              mode="contained"
              buttonColor="#10b981"
              textColor="#fff"
              icon="checkbox-marked-circle-outline"
              onPress={() => updateOrderStatus(item.id, 'READY')}
              style={styles.actionBtn}
            >
              Mark Ready
            </Button>
          )}
          {item.status === 'READY' && (
            <View style={styles.readyBanner}>
              <Ionicons name="checkmark-done-circle" size={18} color="#10b981" />
              <Text style={styles.readyText}>Waiting for Pickup</Text>
            </View>
          )}
        </View>
      </Surface>
    );
  };

  return (
    <View style={styles.container}>
      {/* Title & Tabs */}
      <View style={styles.topSection}>
        <View style={styles.titleRow}>
          <View style={styles.titleContainer}>
            <View style={styles.iconBg}>
              <Ionicons name="restaurant" size={18} color="#f59e0b" />
            </View>
            <Text style={styles.titleText}>Kitchen Queue</Text>
          </View>
          <Button mode="text" textColor="#f59e0b" onPress={() => fetchOrders()} icon="refresh">
            Refresh
          </Button>
        </View>

        {/* Tab Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
          <View style={styles.tabsRow}>
            {(['ALL', 'NEW', 'PREPARING', 'READY'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Grid Queue List */}
      {getFilteredOrders().length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="sparkles" size={56} color="#334155" />
          <Text style={styles.emptyTitle}>Kitchen is Clear!</Text>
          <Text style={styles.emptySubtitle}>No pending orders to cook. Outstanding work.</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredOrders()}
          renderItem={renderKitchenCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  topSection: {
    backgroundColor: '#151c2c',
    borderBottomWidth: 1,
    borderBottomColor: '#232d45',
    paddingTop: 16,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f59e0b15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  titleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  tabsScroll: {
    paddingHorizontal: 24,
    marginVertical: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 32,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#0c0f17',
    borderColor: '#232d45',
    borderWidth: 1,
  },
  activeTabButton: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  activeTabButtonText: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#cbd5e1',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
  },
  orderCard: {
    backgroundColor: '#151c2c',
    borderRadius: 20,
    borderColor: '#232d45',
    borderWidth: 1,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  tableNumber: {
    fontSize: 14,
    color: '#cbd5e1',
    fontWeight: '700',
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginTop: 6,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardDivider: {
    marginVertical: 12,
    backgroundColor: '#232d45',
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    marginVertical: 2,
  },
  itemMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemQty: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f8fafc',
  },
  remarkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    marginLeft: 28,
  },
  remarkText: {
    fontSize: 12,
    color: '#f59e0b',
    fontStyle: 'italic',
  },
  cardActions: {
    marginTop: 8,
    alignItems: 'center',
  },
  actionBtn: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 4,
  },
  readyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  readyText: {
    color: '#10b981',
    fontWeight: '700',
    fontSize: 14,
  },
});
