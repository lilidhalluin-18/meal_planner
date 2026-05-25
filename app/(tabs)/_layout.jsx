import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#EF9F27',
                tabBarInactiveTintColor: '#888780',
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopColor: '#D3D1C7',
                    borderTopWidth: 0.5,
                },
            }}
        >
            <Tabs.Screen
                name="recettes"
                options={{
                    title: 'Recettes',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="book-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="menu"
                options={{
                    title: 'Menu',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="calendar-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="extras"
                options={{
                    title: 'Extras',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="basket-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="courses"
                options={{
                    title: 'Courses',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="cart-outline" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}