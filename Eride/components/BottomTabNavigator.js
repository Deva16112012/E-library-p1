import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import RentScreen from './RentScreen';
import HistoryScreen from './HistoryScreen';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Rent" component={RentScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
    </Tab.Navigator>
  );
}