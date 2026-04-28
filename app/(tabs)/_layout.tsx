import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarActiveTintColor: '#4B5FD5',
                tabBarInactiveTintColor: '#9CA3AF',
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 24,
                    left: 24,
                    right: 24,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: '#FFFFFF',
                    borderTopWidth: 0,
                    paddingBottom: 0,
                    shadowColor: '#6B7280',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.15,
                    shadowRadius: 20,
                    elevation: 12,
                    // Agar konten tidak tertutup di Android
                    ...(Platform.OS === 'android' && { paddingBottom: 0 }),
                },
                tabBarItemStyle: {
                    paddingTop: 13,
                },
            }}
        >
            {/* Tab Home */}
            <Tabs.Screen
                name="Home"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'home' : 'home-outline'}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* Tab Explore */}
            <Tabs.Screen
                name="explore"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'compass' : 'compass-outline'}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* Tab Search */}
            <Tabs.Screen
                name="index"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'search' : 'search-outline'}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* Tab Profile */}
            <Tabs.Screen
                name="Profile"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'person' : 'person-outline'}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}
