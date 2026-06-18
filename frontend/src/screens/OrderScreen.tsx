import React from 'react';
import { StyleSheet, View, ScrollView, FlatList, Alert } from 'react-native';
import { Button, Text, Surface, IconButton, Divider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore, { CartItem } from '../store/usePosStore';

export default function OrderScreen({ navigation }: any) {
  const { cart, activeTableId, tables, updateCartQuantity, removeFromCart, submitOrder, clearCart } = usePosStore();

  const getTableNumber = () => {
    const table = tables.find((t) => t.id === activeTableId);
    return table ? table.tableNumber : 'None Selected';
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.10; // 10% tax rate
  const grandTotal = subtotal + tax;

  const handleSubmit = async () => {
    if (!activeTableId) {
      Alert.alert('Table Required', 'Please select a dining table before placing the order.');
      return;
    }
    if (cart.length === 0) {
      Alert.alert('Empty Order', 'Please add items to your cart.');
      return;
    }

    const order = await submitOrder();
    if (order) {
      Alert.alert(
        'Order Placed',
        `Order #${order.id} was created successfully for ${getTableNumber()}!`,
        [{ text: 'OK', onPress: () => navigation.navigate('Dashboard') }]
      );
    } else {
      Alert.alert('Submission Error', 'Failed to submit the order. Please try again.');
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    return (
      <Surface style={styles.itemRow} elevation={1}>
        <View style={styles.itemMain}>
          <Text style={styles.itemName}>{item.menuItem.name}</Text>
          <Text style={styles.itemPrice}>${(item.menuItem.price * item.quantity).toFixed(2)}</Text>
        </View>

        {item.remark ? (
          <Text style={styles.itemRemark}>Remark: "{item.remark}"</Text>
        ) : null}

        <View style={styles.controlRow}>
          {/* Quantity Selectors */}
          <View style={styles.qtyContainer}>
            <IconButton
              icon="minus"
              size={16}
              mode="outlined"
              iconColor="#cbd5e1"
              style={[styles.qtyBtn, { borderColor: '#334155', borderWidth: 1 }]}
              onPress={() => {
                if (item.quantity > 1) {
                  updateCartQuantity(item.menuItem.id, item.remark, item.quantity - 1);
                } else {
                  removeFromCart(item.menuItem.id, item.remark);
                }
              }}
            />
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <IconButton
              icon="plus"
              size={16}
              mode="outlined"
              iconColor="#cbd5e1"
              style={[styles.qtyBtn, { borderColor: '#334155', borderWidth: 1 }]}
              onPress={() => updateCartQuantity(item.menuItem.id, item.remark, item.quantity + 1)}
            />
          </View>
          
          <IconButton
            icon="trash-can-outline"
            iconColor="#f43f5e"
            size={20}
            onPress={() => removeFromCart(item.menuItem.id, item.remark)}
          />
        </View>
      </Surface>
    );
  };

  return (
    <View style={styles.container}>
      {/* Table Selector Banner */}
      <Surface style={styles.tableHeader} elevation={2}>
        <View style={styles.tableHeaderLeft}>
          <Ionicons name="restaurant" size={20} color="#6366f1" />
          <Text style={styles.tableHeaderText}>Dining Table: {getTableNumber()}</Text>
        </View>
        <Button mode="text" textColor="#38bdf8" onPress={() => navigation.navigate('TableMap')}>
          {activeTableId ? 'Change Table' : 'Select Table'}
        </Button>
      </Surface>

      {/* Cart Items List */}
      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={64} color="#334155" />
          <Text style={styles.emptyTitle}>Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>Go back to menu and add some delicious items.</Text>
          <Button
            mode="contained"
            buttonColor="#6366f1"
            textColor="#fff"
            onPress={() => navigation.navigate('MenuSelection')}
            style={styles.browseBtn}
          >
            Browse Menu
          </Button>
        </View>
      ) : (
        <FlatList
          data={cart}
          renderItem={renderCartItem}
          keyExtractor={(item, index) => `${item.menuItem.id}-${item.remark}-${index}`}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Checkout Calculations Panel */}
      {cart.length > 0 && (
        <Surface style={styles.calcPanel} elevation={4}>
          <View style={styles.calcRow}>
            <Text style={styles.calcLabel}>Subtotal</Text>
            <Text style={styles.calcValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.calcRow}>
            <Text style={styles.calcLabel}>Tax (10%)</Text>
            <Text style={styles.calcValue}>${tax.toFixed(2)}</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.calcRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <Button
              mode="outlined"
              textColor="#f43f5e"
              style={[styles.clearBtn, { borderColor: '#f43f5e' }]}
              onPress={clearCart}
            >
              Clear Cart
            </Button>
            <Button
              mode="contained"
              buttonColor="#10b981"
              textColor="#fff"
              onPress={handleSubmit}
              style={styles.submitBtn}
              contentStyle={styles.submitBtnContent}
            >
              Submit Order
            </Button>
          </View>
        </Surface>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#151c2c',
    borderBottomWidth: 1,
    borderBottomColor: '#232d45',
  },
  tableHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tableHeaderText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#cbd5e1',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  browseBtn: {
    marginTop: 24,
    borderRadius: 10,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  itemRow: {
    backgroundColor: '#151c2c',
    borderColor: '#232d45',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  itemMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#cbd5e1',
  },
  itemRemark: {
    fontSize: 12,
    color: '#f59e0b',
    marginTop: 4,
    fontStyle: 'italic',
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    margin: 0,
  },
  qtyText: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  calcPanel: {
    backgroundColor: '#151c2c',
    borderTopColor: '#232d45',
    borderTopWidth: 1,
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  calcLabel: {
    color: '#94a3b8',
    fontSize: 13,
  },
  calcValue: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    marginVertical: 12,
    backgroundColor: '#232d45',
  },
  totalLabel: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 12,
  },
  clearBtn: {
    flex: 0.4,
    borderRadius: 12,
  },
  submitBtn: {
    flex: 0.6,
    borderRadius: 12,
  },
  submitBtnContent: {
    paddingVertical: 4,
  },
});
