import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    Platform,
    RefreshControl,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { getUser, logout, updateAvatar, updateBio, User } from '@/services/authService';
import { getMyPosts } from '@/services/postService';
import { API_BASE_URL } from '@/constants/api';

const STORAGE_BASE_URL = API_BASE_URL.replace('/api', '');

export default function ProfileTab() {
    const [user, setUser] = useState<User | null>(null);
    const [loggingOut, setLoggingOut] = useState(false);
    const [myPosts, setMyPosts] = useState<any[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);
    
    // Bio state
    const [isBioModalVisible, setIsBioModalVisible] = useState(false);
    const [bioInput, setBioInput] = useState('');
    const [updatingProfile, setUpdatingProfile] = useState(false);

    // Logout state
    const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadUser();
            fetchMyPosts();
        }, [])
    );

    const loadUser = async () => {
        const u = await getUser();
        setUser(u);
        if (u?.bio) setBioInput(u.bio);
    };

    const fetchMyPosts = async () => {
        setLoadingPosts(true);
        try {
            const data = await getMyPosts();
            // Filter hanya post yang ada image, dan assign random height untuk masonry
            const postsWithImages = data
                .filter((p: any) => p.image != null)
                .map((p: any) => ({
                    ...p,
                    cardHeight: Math.floor(Math.random() * (280 - 150 + 1)) + 150 // height random 150 - 280
                }));
            setMyPosts(postsWithImages);
        } catch (error) {
            console.error('Failed to fetch my posts:', error);
        } finally {
            setLoadingPosts(false);
        }
    };

    const performLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
        } finally {
            setLoggingOut(false);
            router.replace('/home');
        }
    };

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            setUpdatingProfile(true);
            try {
                const newAvatarUrl = await updateAvatar(result.assets[0].uri);
                setUser((prev) => prev ? { ...prev, avatar: newAvatarUrl } : null);
            } catch (e) {
                Alert.alert('Error', 'Gagal mengunggah foto profil.');
            } finally {
                setUpdatingProfile(false);
            }
        }
    };

    const handleSaveBio = async () => {
        setUpdatingProfile(true);
        try {
            const updatedUser = await updateBio(bioInput);
            setUser(updatedUser);
            setIsBioModalVisible(false);
        } catch (e) {
            Alert.alert('Error', 'Gagal menyimpan bio.');
        } finally {
            setUpdatingProfile(false);
        }
    };

    const handleLogout = () => {
        setIsLogoutModalVisible(true);
    };

    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchMyPosts();
        setRefreshing(false);
    };

    const leftColumn = myPosts.filter((_, i) => i % 2 === 0);
    const rightColumn = myPosts.filter((_, i) => i % 2 !== 0);
    const rows = Array.from({ length: Math.max(leftColumn.length, rightColumn.length) }).map((_, i) => ({
        left: leftColumn[i],
        right: rightColumn[i],
        id: i.toString(),
    }));

    const renderHeader = () => (
        <View style={{
            paddingVertical: 32,
            backgroundColor: '#F8F9FB',
        }}>

            {/* Avatar + Info */}
            <View style={{
                alignItems: 'center',
                paddingVertical: 32,
                marginHorizontal: 24,
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                shadowColor: '#C5CEEA', 
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
                elevation: 4,
                marginBottom: 24,
            }}>
                <View style={{ position: 'relative', marginBottom: 16 }}>
                    <TouchableOpacity 
                        onPress={handlePickImage}
                        disabled={updatingProfile}
                        activeOpacity={0.8}
                        style={{
                            width: 88,
                            height: 88,
                            borderRadius: 44,
                            backgroundColor: '#4B5FD5',
                            justifyContent: 'center',
                            alignItems: 'center',
                            shadowColor: '#4B5FD5',
                            shadowOffset: { width: 0, height: 6 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                            elevation: 6,
                        }}
                    >
                        {user?.avatar ? (
                            <Image 
                                source={{ uri: user.avatar }} 
                                style={{ width: 88, height: 88, borderRadius: 44 }} 
                            />
                        ) : (
                            <Text style={{
                                fontSize: 36,
                                fontFamily: 'PlusJakartaSans_800ExtraBold',
                                color: '#FFFFFF',
                            }}>
                                {user?.initials ?? '?'}
                            </Text>
                        )}
                        {updatingProfile && (
                            <View style={{ position: 'absolute', backgroundColor: 'rgba(0,0,0,0.5)', width: 88, height: 88, borderRadius: 44, justifyContent: 'center', alignItems: 'center' }}>
                                <ActivityIndicator color="#FFF" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={handlePickImage}
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            backgroundColor: '#FFFFFF',
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            justifyContent: 'center',
                            alignItems: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.2,
                            shadowRadius: 4,
                            elevation: 4,
                        }}
                    >
                        <Ionicons name="camera" size={16} color="#4B5FD5" />
                    </TouchableOpacity>
                </View>
                <Text style={{
                    fontSize: 18,
                    fontFamily: 'PlusJakartaSans_700Bold',
                    color: '#111827',
                    marginBottom: 4,
                }}>
                    {user?.name ?? '—'}
                </Text>
                <Text style={{
                    fontSize: 14,
                    fontFamily: 'PlusJakartaSans_400Regular',
                    color: '#9CA3AF',
                    marginBottom: 16,
                }}>
                    {user?.email ?? '—'}
                </Text>

                {/* Bio Section */}
                <View style={{ width: '100%', alignItems: 'center' }}>
                    <Text style={{
                        fontSize: 14,
                        fontFamily: user?.bio ? 'PlusJakartaSans_400Regular' : 'PlusJakartaSans_400Regular_Italic',
                        color: user?.bio ? '#4B5563' : '#9CA3AF',
                        textAlign: 'center',
                        marginBottom: 12,
                        paddingHorizontal: 16,
                        lineHeight: 22,
                    }}>
                        {user?.bio ? user.bio : "Anda belum menambahkan bio"}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <TouchableOpacity 
                            onPress={() => { setBioInput(user?.bio || ''); setIsBioModalVisible(true); }}
                            style={{
                                paddingVertical: 6,
                                paddingHorizontal: 16,
                                backgroundColor: '#EEF0FF',
                                borderRadius: 20,
                            }}
                        >
                            <Text style={{ color: '#4B5FD5', fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 13 }}>
                                {user?.bio ? 'Edit Bio' : 'Tambahkan Bio'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => router.push('/editProfile')}
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: 16,
                                backgroundColor: '#EEF0FF',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Ionicons name="pencil" size={16} color="#4B5FD5" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Tombol Logout */}
            <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
                <TouchableOpacity
                    onPress={handleLogout}
                    disabled={loggingOut}
                    activeOpacity={0.85}
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                        backgroundColor: '#FEF2F2',
                        borderRadius: 50,
                        height: 56,
                        borderWidth: 1,
                        borderColor: '#FECACA',
                    }}
                >
                    {loggingOut ? (
                        <ActivityIndicator color="#EF4444" />
                    ) : (
                        <>
                            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                            <Text style={{
                                fontSize: 15,
                                fontFamily: 'PlusJakartaSans_700Bold',
                                color: '#EF4444',
                            }}>
                                Keluar
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Title Masonry */}
            <View style={{ paddingHorizontal: 24, marginBottom: 16 }}>
                <Text style={{
                    fontSize: 18,
                    fontFamily: 'PlusJakartaSans_800ExtraBold',
                    color: '#111827',
                }}>
                    Kenanganmu ({myPosts.length})
                </Text>
            </View>
        </View>
    );

    const renderEmpty = () => {
        if (loadingPosts && !refreshing) {
            return <ActivityIndicator size="large" color="#4B5FD5" style={{ marginTop: 20 }} />;
        }
        return (
            <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 40, paddingHorizontal: 40 }}>
                <View style={{
                    width: 100,
                    height: 100,
                    borderRadius: 50,
                    backgroundColor: '#EEF0FF',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginBottom: 16,
                }}>
                    <Ionicons name="images-outline" size={48} color="#4B5FD5" />
                </View>
                <Text style={{ 
                    textAlign: 'center', 
                    color: '#111827', 
                    fontSize: 18,
                    fontFamily: 'PlusJakartaSans_700Bold',
                    marginBottom: 8
                }}>
                    Belum ada kenangan
                </Text>
                <Text style={{ 
                    textAlign: 'center', 
                    color: '#6B7280', 
                    fontSize: 14,
                    fontFamily: 'PlusJakartaSans_400Regular',
                    lineHeight: 22,
                }}>
                    Momen indah yang kamu unggah akan muncul dan tersimpan di sini.
                </Text>
            </View>
        );
    };

    const renderRow = ({ item }: { item: any }) => (
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 24, marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
                {item.left && (
                    <TouchableOpacity 
                        activeOpacity={0.8}
                        onPress={() => router.push({ pathname: '/detailPost', params: { id: item.left.id } })}
                    >
                        <Image
                            source={{ uri: `${STORAGE_BASE_URL}/storage/${item.left.image}` }}
                            style={{ width: '100%', height: item.left.cardHeight, borderRadius: 16 }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                )}
            </View>
            <View style={{ flex: 1 }}>
                {item.right && (
                    <TouchableOpacity 
                        activeOpacity={0.8}
                        onPress={() => router.push({ pathname: '/detailPost', params: { id: item.right.id } })}
                    >
                        <Image
                            source={{ uri: `${STORAGE_BASE_URL}/storage/${item.right.image}` }}
                            style={{ width: '100%', height: item.right.cardHeight, borderRadius: 16 }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />
            <FlatList
                data={rows}
                keyExtractor={(item) => item.id}
                renderItem={renderRow}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4B5FD5']} />
                }
            />

            {/* Modal Edit Bio */}
            <Modal visible={isBioModalVisible} transparent animationType="fade" onRequestClose={() => setIsBioModalVisible(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <View style={{ width: '100%', backgroundColor: '#FFF', borderRadius: 24, padding: 24 }}>
                        <Text style={{ fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827', marginBottom: 16 }}>Edit Bio</Text>
                        <TextInput
                            value={bioInput}
                            onChangeText={setBioInput}
                            placeholder="Tulis sesuatu tentang dirimu..."
                            multiline
                            maxLength={150}
                            style={{
                                backgroundColor: '#F3F4F6',
                                borderRadius: 12,
                                padding: 16,
                                minHeight: 100,
                                textAlignVertical: 'top',
                                fontFamily: 'PlusJakartaSans_400Regular',
                                color: '#111827',
                                fontSize: 14,
                                marginBottom: 24,
                            }}
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
                            <TouchableOpacity 
                                onPress={() => setIsBioModalVisible(false)}
                                style={{ paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12 }}
                            >
                                <Text style={{ color: '#6B7280', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Batal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={handleSaveBio}
                                disabled={updatingProfile}
                                style={{ paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#4B5FD5', borderRadius: 12 }}
                            >
                                {updatingProfile ? (
                                    <ActivityIndicator color="#FFF" size="small" />
                                ) : (
                                    <Text style={{ color: '#FFF', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Simpan</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal Konfirmasi Logout */}
            <Modal visible={isLogoutModalVisible} transparent animationType="fade" onRequestClose={() => setIsLogoutModalVisible(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <View style={{ width: '100%', backgroundColor: '#FFF', borderRadius: 24, padding: 24, alignItems: 'center' }}>
                        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                            <Ionicons name="log-out-outline" size={32} color="#EF4444" />
                        </View>
                        <Text style={{ fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827', marginBottom: 8 }}>Keluar dari Akun?</Text>
                        <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_400Regular', color: '#6B7280', textAlign: 'center', marginBottom: 24 }}>
                            Kamu harus login kembali untuk melihat dan membagikan kenanganmu.
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
                            <TouchableOpacity 
                                onPress={() => setIsLogoutModalVisible(false)}
                                disabled={loggingOut}
                                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center' }}
                            >
                                <Text style={{ color: '#4B5563', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Batal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={performLogout}
                                disabled={loggingOut}
                                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#EF4444', alignItems: 'center' }}
                            >
                                {loggingOut ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={{ color: '#FFF', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Keluar</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
