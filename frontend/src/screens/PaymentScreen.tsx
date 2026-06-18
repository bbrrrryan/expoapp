import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import { Button, Text, Surface, Portal, Dialog, Divider, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';
import { CustomerOrder, PaymentMethod } from '../types';

export default function PaymentScreen() {
  const { orders, fetchOrders, processPayment } = usePosStore();
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [receiptVisible, setReceiptVisible] = useState(false);
  const [receiptData, setReceiptData] = useState<{ id: number; paymentDate: string } | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const getUnpaidOrders = () => {
    return orders.filter((o) => o.status !== 'COMPLETED');
  };

  const openCheckout = (order: CustomerOrder) => {
    setSelectedOrder(order);
    setPaymentMethod('CASH');
    setCheckoutVisible(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedOrder) return;

    const success = await processPayment(
      selectedOrder.id,
      selectedOrder.grandTotal,
      paymentMethod
    );

    if (success) {
      setCheckoutVisible(false);
      setReceiptData({
        id: Math.floor(Math.random() * 90000) + 10000,
        paymentDate: new Date().toLocaleString(),
      });
      setReceiptVisible(true);
      fetchOrders(); // Refresh list
    } else {
      Alert.alert('Payment Error', 'Failed to process payment. Please verify amount and try again.');
    }
  };

  const closeReceipt = () => {
    setReceiptVisible(false);
    setSelectedOrder(null);
    setReceiptData(null);
  };

  const renderOrderCard = ({ item }: { item: CustomerOrder }) => {
    return (
      <Surface style={styles.orderItem} elevation={1}>
        <View style={styles.orderLeft}>
          <Text style={styles.orderNum}>Order #{item.id}</Text>
          <Text style={styles.tableNum}>{item.table ? item.table.tableNumber : 'Walk-In'}</Text>
          <View style={[styles.statusTag, { backgroundColor: getStatusBg(item.status) }]}>
            <Text style={[styles.statusTagText, { color: getStatusColor(item.status) }]}>
              {item.status}
            </Text>
          </View>
        </View>
        <View style={styles.orderRight}>
          <Text style={styles.orderTotal}>${item.grandTotal.toFixed(2)}</Text>
          <Button
            mode="contained"
            buttonColor="#10b981"
            textColor="#fff"
            onPress={() => openCheckout(item)}
            style={styles.payBtn}
            labelStyle={styles.payBtnLabel}
          >
            Bill Out
          </Button>
        </View>
      </Surface>
    );
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'NEW': return '#6366f115';
      case 'PREPARING': return '#f59e0b15';
      case 'READY': return '#10b98115';
      default: return '#334155';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NEW': return '#6366f1';
      case 'PREPARING': return '#f59e0b';
      case 'READY': return '#10b981';
      default: return '#cbd5e1';
    }
  };

  return (
    <View style={styles.container}>
      {/* Title Bar */}
      <View style={styles.titleBar}>
        <View style={styles.titleContainer}>
          <View style={styles.iconBg}>
            <Ionicons name="card" size={18} color="#10b981" />
          </View>
          <Text style={styles.titleText}>Billing Receipts</Text>
        </View>
        <Button mode="text" textColor="#10b981" onPress={() => fetchOrders()} icon="refresh">
          Refresh
        </Button>
      </View>

      {/* List of Unpaid Orders */}
      {getUnpaidOrders().length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="shield-checkmark" size={64} color="#334155" />
          <Text style={styles.emptyTitle}>All Orders Paid!</Text>
          <Text style={styles.emptySubtitle}>There are no pending balances to settle right now.</Text>
        </View>
      ) : (
        <FlatList
          data={getUnpaidOrders()}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Checkout Selection Dialog */}
      <Portal>
        <Dialog visible={checkoutVisible} onDismiss={() => setCheckoutVisible(false)} style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>
            Checkout Order #{selectedOrder?.id}
          </Dialog.Title>
          <Dialog.Content>
            {/* Amount Summary */}
            <View style={styles.summaryContainer}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${selectedOrder?.subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Service Tax (10%)</Text>
                <Text style={styles.summaryValue}>${selectedOrder?.tax.toFixed(2)}</Text>
              </View>
              <Divider style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalLabel}>Grand Total Due</Text>
                <Text style={styles.summaryTotalValue}>${selectedOrder?.grandTotal.toFixed(2)}</Text>
              </View>
            </View>

            {/* Payment Method Selector */}
            <Text style={styles.sectionLabel}>Select Payment Method</Text>
            <View style={styles.methodRow}>
              {(['CASH', 'CARD', 'QR'] as const).map((method) => {
                const isActive = paymentMethod === method;
                let iconName: any = 'cash-outline';
                if (method === 'CARD') iconName = 'card-outline';
                if (method === 'QR') iconName = 'qr-code-outline';

                return (
                  <TouchableOpacity
                    key={method}
                    style={[styles.methodCard, isActive && styles.activeMethodCard]}
                    onPress={() => setPaymentMethod(method)}
                  >
                    <Ionicons name={iconName} size={24} color={isActive ? '#10b981' : '#64748b'} />
                    <Text style={[styles.methodText, isActive && styles.activeMethodText]}>
                      {method}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button textColor="#94a3b8" onPress={() => setCheckoutVisible(false)}>
              Cancel
            </Button>
            <Button
              mode="contained"
              buttonColor="#10b981"
              textColor="#fff"
              onPress={handleConfirmPayment}
              style={styles.confirmBtn}
            >
              Process Payment
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Simulated Receipt Dialog */}
      <Portal>
        <Dialog visible={receiptVisible} onDismiss={closeReceipt} style={styles.receiptDialog}>
          <Dialog.Content style={styles.receiptContent}>
            <Text style={styles.receiptHeader}>SmartPOS Lite</Text>
            <Text style={styles.receiptHeaderSubtitle}>123 Culinary Boulevard, Food City</Text>
            
            <View style={styles.receiptStarLine} />
            
            <Text style={styles.receiptInfoText}>Receipt No: {receiptData?.id}</Text>
            <Text style={styles.receiptInfoText}>Date: {receiptData?.paymentDate}</Text>
            <Text style={styles.receiptInfoText}>
              Table: {selectedOrder?.table ? selectedOrder.table.tableNumber : 'Walk-In'}
            </Text>
            
            <View style={styles.receiptStarLine} />

            {/* Items Purchased */}
            <ScrollView style={styles.receiptItemsScroll}>
              {selectedOrder?.orderItems.map((item) => (
                <View key={item.id} style={styles.receiptItemRow}>
                  <Text style={styles.receiptItemName}>
                    {item.menuItem.name} x{item.quantity}
                  </Text>
                  <Text style={styles.receiptItemPrice}>
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.receiptStarLine} />

            {/* Totals */}
            <View style={styles.receiptSummaryRow}>
              <Text style={styles.receiptSummaryLabel}>Subtotal:</Text>
              <Text style={styles.receiptSummaryValue}>${selectedOrder?.subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.receiptSummaryRow}>
              <Text style={styles.receiptSummaryLabel}>Tax (10%):</Text>
              <Text style={styles.receiptSummaryValue}>${selectedOrder?.tax.toFixed(2)}</Text>
            </View>
            <View style={styles.receiptSummaryRow}>
              <Text style={styles.receiptGrandTotalLabel}>GRAND TOTAL:</Text>
              <Text style={styles.receiptGrandTotalValue}>${selectedOrder?.grandTotal.toFixed(2)}</Text>
            </View>

            <View style={styles.receiptStarLine} />
            
            <Text style={styles.receiptPaymentMethod}>Paid via: {paymentMethod}</Text>
            <Text style={styles.receiptFooter}>Thank you for dining with us!</Text>

            <Button
              mode="contained"
              buttonColor="#6366f1"
              textColor="#fff"
              onPress={closeReceipt}
              style={styles.closeReceiptBtn}
            >
              Done
            </Button>
          </Dialog.Content>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  titleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#10b98115',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  titleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  listContent: {
    padding: 16,
    gap: 12,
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
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
  },
  orderItem: {
    backgroundColor: '#151c2c',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderColor: '#232d45',
    borderWidth: 1,
  },
  orderLeft: {
    gap: 4,
  },
  orderNum: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  tableNum: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginTop: 2,
  },
  statusTagText: {
    fontSize: 9,
    fontWeight: '800',
  },
  orderRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  payBtn: {
    borderRadius: 10,
  },
  payBtnLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  dialog: {
    backgroundColor: '#151c2c',
    borderRadius: 20,
    borderColor: '#232d45',
    borderWidth: 1,
  },
  dialogTitle: {
    color: '#f8fafc',
    fontWeight: 'bold',
  },
  summaryContainer: {
    backgroundColor: '#0c0f17',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  summaryLabel: {
    color: '#94a3b8',
    fontSize: 12,
  },
  summaryValue: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
  },
  summaryDivider: {
    marginVertical: 10,
    backgroundColor: '#232d45',
  },
  summaryTotalLabel: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 'bold',
  },
  summaryTotalValue: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sectionLabel: {
    color: '#94a3b8',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 10,
  },
  methodCard: {
    flex: 1,
    backgroundColor: '#0c0f17',
    borderColor: '#232d45',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  activeMethodCard: {
    borderColor: '#10b981',
    backgroundColor: '#10b98110',
  },
  methodText: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
  },
  activeMethodText: {
    color: '#10b981',
  },
  dialogActions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  confirmBtn: {
    borderRadius: 10,
  },
  receiptDialog: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    maxWidth: 360,
    alignSelf: 'center',
  },
  receiptContent: {
    alignItems: 'center',
    padding: 8,
  },
  receiptHeader: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  receiptHeaderSubtitle: {
    color: '#555',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  receiptStarLine: {
    width: '100%',
    height: 1,
    borderWidth: 0.5,
    borderColor: '#000',
    borderStyle: 'dashed',
    marginVertical: 10,
  },
  receiptInfoText: {
    color: '#000',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    alignSelf: 'flex-start',
    marginVertical: 1,
  },
  receiptItemsScroll: {
    maxHeight: 120,
    width: '100%',
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 2,
  },
  receiptItemName: {
    color: '#000',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptItemPrice: {
    color: '#000',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 1,
  },
  receiptSummaryLabel: {
    color: '#333',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptSummaryValue: {
    color: '#000',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptGrandTotalLabel: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptGrandTotalValue: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  receiptPaymentMethod: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: 4,
  },
  receiptFooter: {
    color: '#333',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  closeReceiptBtn: {
    marginTop: 20,
    width: '100%',
    borderRadius: 8,
  },
});
