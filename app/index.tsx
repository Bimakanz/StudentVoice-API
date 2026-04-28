import { router } from 'expo-router';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { getToken } from '@/services/authService';

export default function Index() {
    useEffect(() => {
        // Cek apakah ada token tersimpan di AsyncStorage
        getToken().then((token) => {
            if (token) {
                // Sudah login → langsung ke Home
                router.replace('/(tabs)/Home');
            } else {
                // Belum login → ke halaman Login
                router.replace('/home');
            }
        });
    }, []);

    // Loading spinner saat mengecek token
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EFF3FB' }}>
            <ActivityIndicator size="large" color="#4B5FD5" />
        </View>
    );
}
