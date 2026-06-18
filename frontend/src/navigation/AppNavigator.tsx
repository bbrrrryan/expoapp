import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import usePosStore from '../store/usePosStore';

// Screens
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import TableScreen from '../screens/TableScreen';
import MenuScreen from '../screens/MenuScreen';
import OrderScreen from '../screens/OrderScreen';
import KitchenScreen from '../screens/KitchenScreen';
import PaymentScreen from '../screens/PaymentScreen';
import AiInsightsScreen from '../screens/AiInsightsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator matching User Roles
function TabNavigator() {
  const { user } = usePosStore();

  const isChef = user?.role === 'KITCHEN';
  const isStaff = user?.role === 'STAFF';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home';
          if (route.name === 'Home') iconName = 'grid-outline';
          else if (route.name === 'TableMap') iconName = 'map-outline';
          else if (route.name === 'KitchenQueue') iconName = 'flame-outline';
          else if (route.name === 'Checkout') iconName = 'card-outline';
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          backgroundColor: '#151c2c',
          borderTopColor: '#232d45',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: '#151c2c',
          shadowColor: 'transparent',
          borderBottomWidth: 1,
          borderBottomColor: '#232d45',
        },
        headerTintColor: '#f8fafc',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 16,
        },
      })}
    >
      {/* Home Dashboard is visible to all */}
      <Tab.Screen 
        name="Home" 
        component={DashboardScreen} 
        options={{ title: 'Dashboard' }} 
      />

      {/* Table Map is visible to Waiter (Staff) & Admin */}
      {(isStaff || isAdmin) && (
        <Tab.Screen 
          name="TableMap" 
          component={TableScreen} 
          options={{ title: 'Tables Map' }} 
        />
      )}

      {/* Kitchen Queue is visible to Chef (Kitchen) & Admin */}
      {(isChef || isAdmin) && (
        <Tab.Screen 
          name="KitchenQueue" 
          component={KitchenScreen} 
          options={{ title: 'Kitchen Queue' }} 
        />
      )}

      {/* Checkout/Payments is visible to Waiter & Admin */}
      {(isStaff || isAdmin) && (
        <Tab.Screen 
          name="Checkout" 
          component={PaymentScreen} 
          options={{ title: 'Checkout & Bills' }} 
        />
      )}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { token } = usePosStore();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#151c2c',
          },
          headerTintColor: '#f8fafc',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#0c0f17',
          },
        }}
      >
        {token == null ? (
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ headerShown: false }} 
          />
        ) : (
          <>
            {/* Main Tabs Container */}
            <Stack.Screen 
              name="MainTabs" 
              component={TabNavigator} 
              options={{ headerShown: false }} 
            />
            {/* Common Stack Screens */}
            <Stack.Screen 
              name="MenuSelection" 
              component={MenuScreen} 
              options={{ title: 'Select Menu Items' }} 
            />
            <Stack.Screen 
              name="ActiveCart" 
              component={OrderScreen} 
              options={{ title: 'Order Builder' }} 
            />
            <Stack.Screen 
              name="AiInsights" 
              component={AiInsightsScreen} 
              options={{ title: 'AI Business Advisor' }} 
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
