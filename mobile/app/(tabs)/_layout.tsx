import { Tabs } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function TabLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        headerShown: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Food Tracker',
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push('/create-post')}>
              <Text style={{ fontSize: 30, marginRight: 15 }}>+</Text>
            </TouchableOpacity>
          ),
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <Text style={{ fontSize: 16, marginLeft: 15 }}>Profile</Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Tabs>
  );
}
