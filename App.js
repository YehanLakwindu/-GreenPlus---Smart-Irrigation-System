import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import DashboardScreen from './src/screens/DashboardScreen';
import ControlsScreen from './src/screens/ControlsScreen';
import ChartsScreen from './src/screens/ChartsScreen';
import LogsScreen from './src/screens/LogsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor="#4CAF50" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            switch (route.name) {
              case 'Dashboard':
                iconName = 'dashboard';
                break;
              case 'Controls':
                iconName = 'settings';
                break;
              case 'Charts':
                iconName = 'bar-chart';
                break;
              case 'Logs':
                iconName = 'history';
                break;
              default:
                iconName = 'circle';
            }
            return <MaterialIcons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#4CAF50',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#e0e0e0',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          headerStyle: {
            backgroundColor: '#4CAF50',
            elevation: 4,
            shadowOpacity: 0.3,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
        })}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ 
            title: '🌱 GreenPlus',
            tabBarLabel: 'Dashboard'
          }} 
        />
        <Tab.Screen 
          name="Controls" 
          component={ControlsScreen}
          options={{ 
            title: '⚙️ Controls',
            tabBarLabel: 'Settings'
          }}
        />
        <Tab.Screen 
          name="Charts" 
          component={ChartsScreen}
          options={{ 
            title: '📊 Charts',
            tabBarLabel: 'Charts'
          }}
        />
        <Tab.Screen 
          name="Logs" 
          component={LogsScreen}
          options={{ 
            title: '📋 History',
            tabBarLabel: 'History'
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}