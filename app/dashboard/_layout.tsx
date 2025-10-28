import { Tabs } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { MaterialIcons as Icon } from '@expo/vector-icons';
import designSystem from '../../design-system/design';

const DashboardLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: designSystem.textWeak,
        tabBarActiveTintColor: designSystem.primaryColor,
        tabBarStyle: {
          backgroundColor: designSystem.outlier,
          borderTopColor: 'transparent',
          height: 80,
          paddingBottom: 10,
          paddingTop: 5,
          
      
        },
        tabBarLabelStyle: {
          marginTop: 6,
          fontSize: 12,
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Icon name="dashboard" color={color} size={40} />
          ),
        }}
      />
      <Tabs.Screen
        name="newEqub"
        options={{
          tabBarLabel: '', 
          tabBarIcon: ({ color, focused }) => (
            <View
              style={{
                backgroundColor: designSystem.primaryColor,
                borderColor:designSystem.fill,
                borderWidth:20,
                bottom:10,
                borderRadius: 60, 
                padding: 10, 
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="add-circle" color={focused ? designSystem.textStrong : designSystem.textWeak} size={30} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => (
            <Icon name="person" color={color} size={40} />
          ),
        }}
      />
    </Tabs>
  );
};

export default DashboardLayout;