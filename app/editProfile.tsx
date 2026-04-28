import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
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
    Modal,
} from 'react-native';
import { getUser, updateProfileInfo } from '@/services/authService';

export default function EditProfileScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [bio, setBio] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            const u = await getUser();
            if (u) {
                setName(u.name || '');
                setEmail(u.email || '');
                setBio(u.bio || '');
            }
            setInitialLoad(false);
        };
        fetchUserData();
    }, []);

    const handleSave = async () => {
        if (!name || !email) {
            Alert.alert('Error', 'Nama dan Email tidak boleh kosong.');
            return;
        }

        setLoading(true);
        try {
            await updateProfileInfo(name, email, bio);
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                router.back();
            }, 2000);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Gagal menyimpan profil.');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoad) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#4B5FD5" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{marginTop:35, flex: 1, backgroundColor: '#F8F9FB' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />
            
            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
                    <Ionicons name="arrow-back" size={24} color="#111827" />
                </TouchableOpacity>
                <Text style={{ fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827' }}>
                    Edit Profil
                </Text>
                <View style={{ width: 32 }} /> {/* Placeholder */}
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={{ padding: 24 }}>
                    
                    {/* Input Nama */}
                    <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_700Bold', color: '#4B5563', marginBottom: 8 }}>
                        NAMA LENGKAP
                    </Text>
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 16, height: 54, justifyContent: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#D1D5DB' }}>
                        <TextInput
                            style={{ flex: 1, fontSize: 15, fontFamily: 'PlusJakartaSans_500Medium', color: '#111827' }}
                            value={name}
                            onChangeText={setName}
                            placeholder="Masukkan nama"
                        />
                    </View>

                    {/* Input Email */}
                    <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_700Bold', color: '#4B5563', marginBottom: 8 }}>
                        EMAIL
                    </Text>
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 16, height: 54, justifyContent: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#D1D5DB' }}>
                        <TextInput
                            style={{ flex: 1, fontSize: 15, fontFamily: 'PlusJakartaSans_500Medium', color: '#111827' }}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="contoh@gmail.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    {/* Input Bio */}
                    <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_700Bold', color: '#4B5563', marginBottom: 8 }}>
                        BIO
                    </Text>
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, minHeight: 120, marginBottom: 32, borderWidth: 1, borderColor: '#D1D5DB' }}>
                        <TextInput
                            style={{ flex: 1, fontSize: 15, fontFamily: 'PlusJakartaSans_500Medium', color: '#111827', textAlignVertical: 'top' }}
                            value={bio}
                            onChangeText={setBio}
                            placeholder="Tuliskan sesuatu tentang dirimu..."
                            multiline
                            maxLength={150}
                        />
                    </View>

                    {/* Tombol Simpan */}
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={loading}
                        style={{
                            backgroundColor: '#4B5FD5',
                            borderRadius: 50,
                            height: 56,
                            justifyContent: 'center',
                            alignItems: 'center',
                            shadowColor: '#4B5FD5',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.3,
                            shadowRadius: 8,
                            elevation: 6,
                        }}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold' }}>
                                Simpan Perubahan
                            </Text>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>

            {/* Modal Sukses */}
            <Modal visible={showSuccess} transparent animationType="fade">
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <View style={{ width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 10 }}>
                        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
                            <Ionicons name="checkmark-circle" size={56} color="#10B981" />
                        </View>
                        <Text style={{ fontSize: 22, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#111827', marginBottom: 8, textAlign: 'center' }}>
                            Profil Diperbarui!
                        </Text>
                        <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_400Regular', color: '#6B7280', textAlign: 'center' }}>
                            Perubahan pada profil kamu telah berhasil disimpan.
                        </Text>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
