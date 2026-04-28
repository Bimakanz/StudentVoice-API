import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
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
import { register } from '@/services/authService';

export default function RegisterScreen() {
    const [namaLengkap, setNamaLengkap] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showKonfirmasi, setShowKonfirmasi] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        if (!namaLengkap || !email || !password || !konfirmasiPassword) {
            setError('Semua field wajib diisi.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await register(namaLengkap, email, password, konfirmasiPassword);
            router.replace('/(tabs)/Home');
        } catch (e: any) {
            setError(e.message || 'Registrasi gagal. Coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const handleMasuk = () => {
        router.replace('/home');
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
                            Bergabung{'\n'}dengan{'\n'}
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
                            Mulailah perjalanan kurasi digital Anda dengan estetika yang tak tertandingi.
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={{ width: '100%' }}>

                        {/* Nama Lengkap */}
                        <Text
                            style={{
                                fontSize: 11,
                                fontFamily: 'PlusJakartaSans_700Bold',
                                color: '#9CA3AF',
                                letterSpacing: 1.2,
                                marginBottom: 8,
                            }}
                        >
                            NAMA LENGKAP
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
                                placeholder="Masukkan nama Anda"
                                placeholderTextColor="#C0C6D4"
                                value={namaLengkap}
                                onChangeText={setNamaLengkap}
                                autoCapitalize="words"
                                autoCorrect={false}
                            />
                            <Ionicons name="person-outline" size={19} color="#C0C6D4" />
                        </View>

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
                                placeholder="contoh@surel.com"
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

                        {/* Konfirmasi Kata Sandi */}
                        <Text
                            style={{
                                fontSize: 11,
                                fontFamily: 'PlusJakartaSans_700Bold',
                                color: '#9CA3AF',
                                letterSpacing: 1.2,
                                marginBottom: 8,
                            }}
                        >
                            KONFIRMASI KATA SANDI
                        </Text>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: '#F2F4F7',
                                borderRadius: 14,
                                marginBottom: 24,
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
                                value={konfirmasiPassword}
                                onChangeText={setKonfirmasiPassword}
                                secureTextEntry={!showKonfirmasi}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity onPress={() => setShowKonfirmasi(!showKonfirmasi)} style={{ padding: 2 }}>
                                <Ionicons
                                    name={showKonfirmasi ? 'eye-outline' : 'shield-checkmark-outline'}
                                    size={19}
                                    color="#C0C6D4"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Terms */}
                        <Text
                            style={{
                                fontSize: 13,
                                fontFamily: 'PlusJakartaSans_400Regular',
                                color: '#6B7280',
                                lineHeight: 20,
                                marginBottom: 28,
                            }}
                        >
                            Dengan mendaftar, Anda menyetujui{' '}
                            <Text style={{ fontFamily: 'PlusJakartaSans_600SemiBold', color: '#4B5FD5' }}>
                                Ketentuan Layanan
                            </Text>
                            {' '}dan{' '}
                            <Text style={{ fontFamily: 'PlusJakartaSans_600SemiBold', color: '#4B5FD5' }}>
                                Kebijakan Privasi
                            </Text>
                            {' '}kami.
                        </Text>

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

                        {/* Tombol Daftar */}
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
                            onPress={handleRegister}
                            activeOpacity={0.85}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', letterSpacing: 0.4 }}>
                                        Daftar Sekarang
                                    </Text>
                                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Link Masuk */}
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
                            <Text
                                style={{
                                    fontSize: 14,
                                    fontFamily: 'PlusJakartaSans_400Regular',
                                    color: '#6B7280',
                                }}
                            >
                                Sudah memiliki akun?
                            </Text>
                            <TouchableOpacity onPress={handleMasuk} activeOpacity={0.7}>
                                <Text
                                    style={{
                                        fontSize: 14,
                                        fontFamily: 'PlusJakartaSans_700Bold',
                                        color: '#4B5FD5',
                                    }}
                                >
                                    Masuk
                                </Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
