import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Searchbar, Button, Text, Surface, Portal, Dialog, TextInput, IconButton, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';
import { MenuItem, MenuCategory } from '../types';

export default function MenuScreen({ navigation }: any) {
  const { menuItems, fetchMenuItems, addToCart, cart, activeTableId, tables } = usePosStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'ALL'>('ALL');
  
  // Dialog State
  const [dialogVisible, setDialogVisible] = useState(false);
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [remark, setRemark] = useState('');

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    fetchMenuItems(query);
  };

  const filterItems = () => {
    if (selectedCategory === 'ALL') return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  };

  const openItemDialog = (item: MenuItem) => {
    if (!item.available) return;
    setActiveItem(item);
    setQuantity(1);
    setRemark('');
    setDialogVisible(true);
  };

  const handleAddToCart = () => {
    if (activeItem) {
      addToCart(activeItem, quantity, remark);
      setDialogVisible(false);
    }
  };

  const getActiveTableNumber = () => {
    const table = tables.find((t) => t.id === activeTableId);
    return table ? table.tableNumber : 'No Table';
  };

  const renderItemCard = ({ item }: { item: MenuItem }) => {
    return (
      <TouchableOpacity
        style={[styles.itemCardWrapper, !item.available && styles.disabledCard]}
        onPress={() => openItemDialog(item)}
        disabled={!item.available}
      >
        <Surface style={styles.itemCard} elevation={1}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
          </View>
          
          <Text style={styles.itemDesc} numberOfLines={2}>
            {item.description || 'No description available.'}
          </Text>

          <View style={styles.itemFooter}>
            <View style={[styles.catBadge, { backgroundColor: getCategoryColor(item.category) + '15' }]}>
              <Text style={[styles.catBadgeText, { color: getCategoryColor(item.category) }]}>
                {item.category}
              </Text>
            </View>
            {!item.available && (
              <Text style={styles.outOfStock}>SOLD OUT</Text>
            )}
          </View>
        </Surface>
      </TouchableOpacity>
    );
  };

  const getCategoryColor = (cat: MenuCategory) => {
    switch (cat) {
      case 'FOOD': return '#38bdf8';
      case 'BEVERAGE': return '#f59e0b';
      case 'DESSERT': return '#ec4899';
      default: return '#cbd5e1';
    }
  };

  return (
    <View style={styles.container}>
      {/* Search & Status Bar */}
      <View style={styles.searchBarContainer}>
        <Searchbar
          placeholder="Search menu items..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
          placeholderTextColor="#64748b"
          iconColor="#64748b"
          inputStyle={{ color: '#f8fafc' }}
        />
        <View style={styles.activeTableInfo}>
          <Text style={styles.tableInfoLabel}>Table:</Text>
          <Text style={styles.tableInfoValue}>{getActiveTableNumber()}</Text>
        </View>
      </View>

      {/* Category Tabs */}
      <View style={styles.categoriesTabs}>
        {(['ALL', 'FOOD', 'BEVERAGE', 'DESSERT'] as const).map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.tabButton, selectedCategory === cat && styles.activeTabButton]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.tabButtonText, selectedCategory === cat && styles.activeTabButtonText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Menu Grid */}
      <FlatList
        data={filterItems()}
        renderItem={renderItemCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={Platform.OS === 'web' ? 3 : 2}
        key={Platform.OS === 'web' ? 'web-grid' : 'mobile-grid'}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
      />

      {/* Cart Navigation Footer Overlay */}
      {cart.length > 0 && (
        <Surface style={styles.cartFooter} elevation={4}>
          <View style={styles.cartFooterLeft}>
            <View style={styles.cartBadgeCount}>
              <Text style={styles.cartBadgeText}>{cart.reduce((s, i) => s + i.quantity, 0)}</Text>
            </View>
            <Text style={styles.cartFooterLabel}>Items in Cart</Text>
          </View>
          <Button
            mode="contained"
            buttonColor="#6366f1"
            textColor="#fff"
            icon="arrow-right"
            contentStyle={{ flexDirection: 'row-reverse' }}
            onPress={() => navigation.navigate('ActiveCart')}
            style={styles.checkoutBtn}
          >
            View Order Builder
          </Button>
        </Surface>
      )}

      {/* Quantity & Remarks Add Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>{activeItem?.name}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.itemDialogPrice}>Price: ${activeItem?.price.toFixed(2)}</Text>
            <Text style={styles.dialogDesc}>{activeItem?.description}</Text>

            {/* Quantity Selector */}
            <Text style={styles.qtyLabel}>Quantity</Text>
            <View style={styles.qtyRow}>
              <IconButton
                icon="minus"
                mode="outlined"
                iconColor="#f8fafc"
                style={{ borderColor: '#334155', borderWidth: 1 }}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              />
              <Text style={styles.qtyVal}>{quantity}</Text>
              <IconButton
                icon="plus"
                mode="outlined"
                iconColor="#f8fafc"
                style={{ borderColor: '#334155', borderWidth: 1 }}
                onPress={() => setQuantity((q) => q + 1)}
              />
            </View>

            {/* Remarks Input */}
            <TextInput
              label="Special Remarks"
              placeholder="e.g. Less spicy, No onions, Extra ice"
              value={remark}
              onChangeText={setRemark}
              mode="outlined"
              style={styles.remarkInput}
              outlineColor="#334155"
              activeOutlineColor="#6366f1"
              textColor="#f8fafc"
              placeholderTextColor="#64748b"
            />
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button textColor="#94a3b8" onPress={() => setDialogVisible(false)}>
              Cancel
            </Button>
            <Button
              mode="contained"
              buttonColor="#6366f1"
              textColor="#fff"
              onPress={handleAddToCart}
              style={styles.addBtn}
            >
              Add To Order
            </Button>
          </Dialog.Actions>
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
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    backgroundColor: '#151c2c',
    borderRadius: 12,
    height: 48,
    borderColor: '#232d45',
    borderWidth: 1,
  },
  activeTableInfo: {
    backgroundColor: '#6366f115',
    borderColor: '#6366f130',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableInfoLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '700',
  },
  tableInfoValue: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '800',
    marginTop: 2,
  },
  categoriesTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#151c2c',
    borderColor: '#232d45',
    borderWidth: 1,
  },
  activeTabButton: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  activeTabButtonText: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100, // Cushion for cart footer
  },
  columnWrapper: {
    gap: 12,
    justifyContent: 'flex-start',
  },
  itemCardWrapper: {
    flex: 1,
    marginBottom: 12,
  },
  disabledCard: {
    opacity: 0.5,
  },
  itemCard: {
    backgroundColor: '#151c2c',
    borderColor: '#232d45',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    height: 140,
    justifyContent: 'space-between',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
    flex: 1,
    marginRight: 8,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#10b981',
  },
  itemDesc: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 16,
    marginVertical: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  catBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },
  outOfStock: {
    color: '#f43f5e',
    fontSize: 10,
    fontWeight: '800',
  },
  cartFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#151c2c',
    borderTopColor: '#232d45',
    borderTopWidth: 1,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cartBadgeCount: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cartBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  cartFooterLabel: {
    color: '#cbd5e1',
    fontWeight: '700',
    fontSize: 14,
  },
  checkoutBtn: {
    borderRadius: 10,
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
  itemDialogPrice: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  dialogDesc: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  qtyLabel: {
    color: '#cbd5e1',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 6,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  qtyVal: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: 'bold',
  },
  remarkInput: {
    backgroundColor: '#0c0f17',
  },
  dialogActions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  addBtn: {
    borderRadius: 10,
  },
});
