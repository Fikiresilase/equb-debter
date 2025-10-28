import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, Tabs } from 'expo-router';
import { Pressable, useColorScheme } from 'react-native';
import designSystem from '../../design-system/design';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={20} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: designSystem.primaryColor,
        tabBarInactiveTintColor: designSystem.textWeak,
        tabBarStyle: {
          backgroundColor: designSystem.cardColor,
          borderTopColor: designSystem.border,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Poppins-Medium',
          marginTop: 2,
        },
        headerStyle: {
          backgroundColor: designSystem.backgroundColor,
          borderBottomColor: designSystem.border,
          borderBottomWidth: 1,
        },
        headerTitleStyle: {
          color: designSystem.textStrong,
          fontFamily: 'Poppins-SemiBold',
          fontSize: 18,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          headerTitle: 'Equb Debter',
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color }) => <TabBarIcon name="calendar" color={color} />,
          headerTitle: 'Payment Calendar',
        }}
      />
      <Tabs.Screen
        name="equbs"
        options={{
          title: 'My Equbs',
          tabBarIcon: ({ color }) => <TabBarIcon name="group" color={color} />,
          headerTitle: 'My Equbs',
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: 'Payments',
          tabBarIcon: ({ color }) => <TabBarIcon name="credit-card" color={color} />,
          headerTitle: 'Payment History',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
          headerTitle: 'Profile',
        }}
      />
    </Tabs>
  );
}
