import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { initDatabase } from '../db/database';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
    useEffect(() => {
        initDatabase();
    }, []);

    return (
        <SafeAreaProvider>
            <Stack screenOptions={{ headerShown: false }} />
        </SafeAreaProvider>
    );
}