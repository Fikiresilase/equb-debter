import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="equb/create" 
          options={{ 
            title: 'Create Equb',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
        <Stack.Screen 
          name="equb/[id]" 
          options={{ 
            title: 'Equb Details',
            headerShown: true
          }} 
        />
        <Stack.Screen 
          name="payment/create" 
          options={{ 
            title: 'Make Payment',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
        <Stack.Screen 
          name="user/profile" 
          options={{ 
            title: 'Profile',
            headerShown: true
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

