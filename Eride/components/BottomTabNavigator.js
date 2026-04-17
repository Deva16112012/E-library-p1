import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import TransactionScreenScreen from './TransactionScreenScreen';
import SearchScreen from './SearchScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === "Rent Ride") {
            iconName = "bicycle";
          } else if (route.name === "Ride History") {
            iconName = "list";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },

        tabBarActiveTintColor: "white",
        tabBarInactiveTintColor: "black",

        tabBarStyle: {
          height: 70,
          backgroundColor: "#0984e3",
          borderTopWidth: 0,
        },

        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: "bold",
          marginBottom: 5,
        }
      })}
    >
      <Tab.Screen name="Transactions" component={TransactionScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
    </Tab.Navigator>
  );
}