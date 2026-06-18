import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { Button, Text, Surface, Portal, Dialog, RadioButton, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';
import { RestaurantTable, TableStatus } from '../types';

export default function TableScreen({ navigation }: any) {
  const { tables, fetchTables, updateTableStatus, selectTableForOrder, activeTableId } = usePosStore();
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [statusVal, setStatusVal] = useState<TableStatus>('AVAILABLE');
  const [dialogVisible, setDialogVisible] = useState(false);

  useEffect(() => {
    fetchTables();
  }, []);

  const openStatusDialog = (table: RestaurantTable) => {
    setSelectedTable(table);
    setStatusVal(table.status);
    setDialogVisible(true);
  };

  const saveStatusChange = async () => {
    if (selectedTable) {
      await updateTableStatus(selectedTable.id, statusVal);
      setDialogVisible(false);
    }
  };

  const handleStartOrder = (table: RestaurantTable) => {
    setDialogVisible(false);
    selectTableForOrder(table.id);
    navigation.navigate('MenuSelection');
  };

  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return '#10b981';
      case 'OCCUPIED':
        return '#f43f5e';
      case 'RESERVED':
        return '#f59e0b';
      default:
        return '#94a3b8';
    }
  };

  const renderTableCard = ({ item }: { item: RestaurantTable }) => {
    const isCurrentActive = activeTableId === item.id;
    const color = getStatusColor(item.status);

    return (
      <TouchableOpacity style={styles.cardWrapper} onPress={() => openStatusDialog(item)}>
        <Surface style={[styles.tableCard, isCurrentActive && styles.activeBorder]} elevation={2}>
          <View style={[styles.statusIndicator, { backgroundColor: color }]} />
          
          <Text style={styles.tableNum}>{item.tableNumber}</Text>
          
          <View style={styles.statusRow}>
            <Text style={[styles.statusText, { color: color }]}>{item.status}</Text>
          </View>

          {isCurrentActive && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>ACTIVE ORDER</Text>
            </View>
          )}
        </Surface>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Title Bar */}
      <View style={styles.titleBar}>
        <View style={styles.titleContainer}>
          <IconButtonContainer icon="grid" size={20} color="#6366f1" />
          <Text style={styles.titleText}>Dining Tables</Text>
        </View>
        <Button mode="text" textColor="#6366f1" onPress={() => fetchTables()} icon="refresh">
          Reload
        </Button>
      </View>

      <FlatList
        data={tables}
        renderItem={renderTableCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
      />

      {/* Dialog for Changing Status and Creating Orders */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)} style={styles.dialog}>
          <Dialog.Title style={styles.dialogTitle}>
            Configure {selectedTable?.tableNumber}
          </Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <Text style={styles.dialogSectionTitle}>Update Table Status</Text>
            <RadioButton.Group onValueChange={(val) => setStatusVal(val as TableStatus)} value={statusVal}>
              <View style={styles.radioOption}>
                <RadioButton.Android value="AVAILABLE" color="#10b981" uncheckedColor="#475569" />
                <Text style={[styles.radioLabel, { color: statusVal === 'AVAILABLE' ? '#10b981' : '#cbd5e1' }]}>
                  AVAILABLE
                </Text>
              </View>
              <View style={styles.radioOption}>
                <RadioButton.Android value="OCCUPIED" color="#f43f5e" uncheckedColor="#475569" />
                <Text style={[styles.radioLabel, { color: statusVal === 'OCCUPIED' ? '#f43f5e' : '#cbd5e1' }]}>
                  OCCUPIED
                </Text>
              </View>
              <View style={styles.radioOption}>
                <RadioButton.Android value="RESERVED" color="#f59e0b" uncheckedColor="#475569" />
                <Text style={[styles.radioLabel, { color: statusVal === 'RESERVED' ? '#f59e0b' : '#cbd5e1' }]}>
                  RESERVED
                </Text>
              </View>
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button textColor="#94a3b8" onPress={() => setDialogVisible(false)}>
              Cancel
            </Button>
            <Button textColor="#38bdf8" onPress={saveStatusChange}>
              Save Status
            </Button>
            <Button
              mode="contained"
              buttonColor="#6366f1"
              textColor="#fff"
              onPress={() => selectedTable && handleStartOrder(selectedTable)}
              style={styles.orderBtn}
            >
              Order Flow
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

// Inline custom Helper for title bar icon
function IconButtonContainer({ icon, size, color }: { icon: string; size: number; color: string }) {
  return (
    <View style={styles.iconBg}>
      <Ionicons name={icon as any} size={size} color={color} />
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
    backgroundColor: '#6366f115',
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
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    gap: 12,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: '33.33%',
    marginBottom: 12,
  },
  tableCard: {
    backgroundColor: '#151c2c',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderColor: '#232d45',
    borderWidth: 1,
    height: 140,
    justifyContent: 'center',
  },
  activeBorder: {
    borderColor: '#6366f1',
    borderWidth: 2,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
    top: 14,
    right: 14,
  },
  tableNum: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  statusRow: {
    marginTop: 8,
    backgroundColor: '#00000020',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  activeBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#6366f1',
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    paddingVertical: 2,
    alignItems: 'center',
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 9,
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
    fontSize: 20,
  },
  dialogContent: {
    paddingBottom: 8,
  },
  dialogSectionTitle: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  radioLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  dialogActions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  orderBtn: {
    borderRadius: 10,
  },
});
