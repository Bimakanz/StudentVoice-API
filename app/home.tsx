import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { login } from '@/services/authService';

export default function HomeScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Email dan kata sandi wajib diisi.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            router.replace('/(tabs)/Home');
        } catch (e: any) {
            setError(e.message || 'Login gagal. Coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = () => {
        router.push('/Register');
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingHorizontal: 28,
                        paddingTop: 56,
                        paddingBottom: 40,
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >

                    {/* Header */}
                    <View style={{ marginBottom: 32 }}>
                        <Text
                            style={{
                                fontSize: 36,
                                fontFamily: 'PlusJakartaSans_800ExtraBold',
                                color: '#111827',
                                lineHeight: 44,
                                marginBottom: 14,
                            }}
                        >
                            Selamat{'\n'}kembali ke{'\n'}
                            <Text
                                style={{
                                    fontFamily: 'PlusJakartaSans_800ExtraBold',
                                    color: '#4B5FD5',
                                    fontStyle: 'italic',
                                }}
                            >
                                StudentVoice.
                            </Text>
                        </Text>
                        <Text
                            style={{
                                fontSize: 14,
                                fontFamily: 'PlusJakartaSans_400Regular',
                                color: '#6B7280',
                                lineHeight: 22,
                            }}
                        >
                            Lanjutkan perjalanan kurasi digital Anda dengan estetika yang tak tertandingi.
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={{ width: '100%' }}>

                        {/* Email */}
                        <Text
                            style={{
                                fontSize: 11,
                                fontFamily: 'PlusJakartaSans_700Bold',
                                color: '#9CA3AF',
                                letterSpacing: 1.2,
                                marginBottom: 8,
                            }}
                        >
                            EMAIL
                        </Text>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: '#F2F4F7',
                                borderRadius: 14,
                                marginBottom: 20,
                                paddingHorizontal: 16,
                                height: 54,
                            }}
                        >
                            <TextInput
                                style={{
                                    flex: 1,
                                    fontSize: 15,
                                    fontFamily: 'PlusJakartaSans_400Regular',
                                    color: '#111827',
                                    height: '100%',
                                }}
                                placeholder="contoh@mail.com"
                                placeholderTextColor="#C0C6D4"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                            <Ionicons name="at-outline" size={19} color="#C0C6D4" />
                        </View>

                        {/* Kata Sandi */}
                        <Text
                            style={{
                                fontSize: 11,
                                fontFamily: 'PlusJakartaSans_700Bold',
                                color: '#9CA3AF',
                                letterSpacing: 1.2,
                                marginBottom: 8,
                            }}
                        >
                            KATA SANDI
                        </Text>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: '#F2F4F7',
                                borderRadius: 14,
                                marginBottom: 16,
                                paddingHorizontal: 16,
                                height: 54,
                            }}
                        >
                            <TextInput
                                style={{
                                    flex: 1,
                                    fontSize: 15,
                                    fontFamily: 'PlusJakartaSans_400Regular',
                                    color: '#111827',
                                    height: '100%',
                                }}
                                placeholder="••••••••"
                                placeholderTextColor="#C0C6D4"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 2 }}>
                                <Ionicons
                                    name={showPassword ? 'eye-outline' : 'lock-closed-outline'}
                                    size={19}
                                    color="#C0C6D4"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Lupa Sandi */}
                        <TouchableOpacity style={{ alignItems: 'flex-end', marginBottom: 28 }}>
                            <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#8A92B0' }}>Lupa sandi?</Text>
                        </TouchableOpacity>

                        {/* Error Message */}
                        {error ? (
                            <Text style={{
                                fontSize: 13,
                                fontFamily: 'PlusJakartaSans_500Medium',
                                color: '#EF4444',
                                textAlign: 'center',
                                marginBottom: 12,
                            }}>
                                {error}
                            </Text>
                        ) : null}

                        {/* Tombol Masuk */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: '#4B5FD5',
                                borderRadius: 50,
                                height: 58,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 8,
                                marginBottom: 28,
                                shadowColor: '#4B5FD5',
                                shadowOffset: { width: 0, height: 8 },
                                shadowOpacity: 0.35,
                                shadowRadius: 16,
                                elevation: 8,
                            }}
                            onPress={handleLogin}
                            activeOpacity={0.85}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', letterSpacing: 0.4 }}>
                                        Masuk
                                    </Text>
                                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Link Daftar */}
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
                            <Text
                                style={{
                                    fontSize: 14,
                                    fontFamily: 'PlusJakartaSans_400Regular',
                                    color: '#6B7280',
                                }}
                            >
                                Belum memiliki akun?
                            </Text>
                            <TouchableOpacity onPress={handleRegister} activeOpacity={0.7}>
                                <Text
                                    style={{
                                        fontSize: 14,
                                        fontFamily: 'PlusJakartaSans_700Bold',
                                        color: '#4B5FD5',
                                    }}
                                >
                                    Daftar Sekarang
                                </Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
