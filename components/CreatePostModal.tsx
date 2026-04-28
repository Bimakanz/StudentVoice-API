import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Alert,
} from 'react-native';
import { getUser, User } from '@/services/authService';
import { createPost, editPost } from '@/services/postService';
import { API_BASE_URL } from '@/constants/api';

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
    visible: boolean;
    onClose: () => void;
    onPostSuccess: () => void;
    initialPost?: any;
};

// ─── Data ──────────────────────────────────────────────────────────────────────

const VIBE_OPTIONS = [
    { label: 'HAPPY',  value: 'Senang' },
    { label: 'SAD',    value: 'Sedih' },
    { label: 'ANGRY',  value: 'Marah' },
    { label: 'MEH',  value: 'Biasa' },
    { label: 'FREE', value: 'Curhat' },
];

const KATEGORI_OPTIONS = ['#Belajar', '#Curhat', '#Epeyepe', '#Mager'];

// ─── Component ────────────────────────────────────────────────────────────────

export default function CreatePostModal({ visible, onClose, onPostSuccess, initialPost }: Props) {
    const [user, setUser] = useState<User | null>(null);
    const [caption, setCaption] = useState('');
    const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
    const [tagline, setTagline] = useState('Senang');
    const [kategori, setKategori] = useState('#Belajar');
    const [lokasi, setLokasi] = useState('');
    const [loading, setLoading] = useState(false);

    // Toast
    const toastOpacity = useRef(new Animated.Value(0)).current;
    const toastY = useRef(new Animated.Value(20)).current;

    // Fetch data user every time modal becomes visible
    useEffect(() => {
        if (visible) {
            getUser().then(setUser);
            if (initialPost) {
                setCaption(initialPost.Post || '');
                setTagline(initialPost.Tagline || 'Senang');
                setKategori(initialPost.Kategori || '#Belajar');
                setLokasi(initialPost.Lokasi || '');
                if (initialPost.image) {
                    const fullImageUrl = initialPost.image.startsWith('http') 
                        ? initialPost.image 
                        : `${API_BASE_URL.replace('/api', '')}/storage/${initialPost.image}`;
                    setImage({ uri: fullImageUrl } as any);
                } else {
                    setImage(null);
                }
            } else {
                resetForm();
            }
        }
    }, [visible, initialPost]);

    const showToast = () => {
        toastOpacity.setValue(0);
        toastY.setValue(20);
        Animated.parallel([
            Animated.timing(toastOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(toastY, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start(() => {
            setTimeout(() => {
                Animated.timing(toastOpacity, { toValue: 0, duration: 400, useNativeDriver: true }).start();
            }, 2000);
        });
    };

    const resetForm = () => {
        setCaption('');
        setImage(null);
        setTagline('Senang');
        setKategori('#Belajar');
        setLokasi('');
    };

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
            allowsEditing: true,
        });

        if (!result.canceled && result.assets.length > 0) {
            setImage(result.assets[0]);
        }
    };

    const handlePost = async () => {
        if (!caption.trim()) return;
        setLoading(true);
        try {
            const data = {
                post: caption,
                tagline,
                kategori,
                lokasi: lokasi || 'Tidak diketahui',
                image: image?.uri,
                imageName: image?.fileName ?? 'photo.jpg',
                imageType: image?.mimeType ?? 'image/jpeg',
            };
            if (initialPost) {
                await editPost(initialPost.id, data);
            } else {
                await createPost(data);
            }
            showToast();
            resetForm();
            setTimeout(() => {
                onClose();
                onPostSuccess();
            }, 500);
        } catch (e: any) {
            console.error("Post error:", e.message);
            if (Platform.OS === 'web') {
                window.alert(`Gagal Posting: ${e.message || 'Terjadi kesalahan saat membuat postingan.'}`);
            } else {
                Alert.alert('Gagal Posting', e.message || 'Terjadi kesalahan saat membuat postingan.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: '#F8F9FB' }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* ── Header ── */}
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 20,
                    paddingTop: 20,
                    paddingBottom: 14,
                    backgroundColor: '#F8F9FB',
                    borderBottomWidth: 1,
                    borderBottomColor: '#F3F4F6',
                }}>
                    <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
                        <Ionicons name="arrow-back" size={24} color="#111827" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827' }}>
                        {initialPost ? 'Edit Post' : 'Create Post'}
                    </Text>
                    <TouchableOpacity
                        onPress={handlePost}
                        disabled={loading || !caption.trim()}
                        activeOpacity={0.85}
                        style={{
                            backgroundColor: caption.trim() && !loading ? '#4B5FD5' : '#C5CEEA',
                            paddingHorizontal: 20,
                            paddingVertical: 5,
                            borderRadius: 50,
                        }}
                    >
                        <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_700Bold', color: '#FFFFFF', marginBottom:1 }}>
                            {loading ? '...' : (initialPost ? 'Simpan' : 'Post')}
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                    {/* ── User Info ── */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16, marginBottom: 16 }}>
                        {user?.avatar ? (
                            <Image
                                source={{ uri: user.avatar }}
                                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#E5E7EB' }}
                            />
                        ) : (
                            <View style={{
                                width: 44, height: 44, borderRadius: 22,
                                backgroundColor: '#4B5FD5',
                                justifyContent: 'center', alignItems: 'center',
                            }}>
                                <Text style={{ fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', color: '#FFFFFF' }}>
                                    {user?.initials ?? '?'}
                                </Text>
                            </View>
                        )}
                        <View>
                            <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827' }}>
                                {user?.name ?? '—'}
                            </Text>
                            <Text style={{ fontSize: 12, fontFamily: 'PlusJakartaSans_400Regular', color: '#9CA3AF' }}>
                                Posting to Public
                            </Text>
                        </View>
                    </View>

                    {/* ── Caption ── */}
                    <View style={{ marginHorizontal: 20, marginBottom: 16 }}>
                        <TextInput
                            style={{
                                fontSize: 16,
                                fontFamily: 'PlusJakartaSans_400Regular',
                                color: '#111827',
                                backgroundColor: '#FFFFFF',
                                borderRadius: 16,
                                padding: 16,
                                minHeight: 120,
                                textAlignVertical: 'top',
                                shadowColor: '#C5CEEA',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.12,
                                shadowRadius: 8,
                                elevation: 2,
                            }}
                            placeholder="Apa yang Anda pikirkan?"
                            placeholderTextColor="#C0C6D4"
                            multiline
                            value={caption}
                            onChangeText={setCaption}
                        />
                    </View>

                    {/* ── Add Media ── */}
                    <TouchableOpacity
                        onPress={handlePickImage}
                        activeOpacity={0.8}
                        style={{
                            marginHorizontal: 20,
                            marginBottom: 24,
                            borderRadius: 16,
                            borderWidth: 1.5,
                            borderColor: '#D1D5DB',
                            borderStyle: 'dashed',
                            overflow: 'hidden',
                            backgroundColor: '#FFFFFF',
                        }}
                    >
                        {image ? (
                            <Image
                                source={{ uri: image.uri }}
                                style={{ width: '100%', height: 180 }}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={{ paddingVertical: 28, alignItems: 'center', gap: 8 }}>
                                <Ionicons name="camera-outline" size={28} color="#9CA3AF" />
                                <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#6B7280' }}>
                                    Add Media
                                </Text>
                                <Text style={{ fontSize: 12, fontFamily: 'PlusJakartaSans_400Regular', color: '#9CA3AF' }}>
                                    Images or Videos
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* ── Vibe Check ── */}
                    <View style={{ marginHorizontal: 20, marginBottom: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <Text style={{ fontSize: 11, fontFamily: 'PlusJakartaSans_700Bold', color: '#9CA3AF', letterSpacing: 1.2 }}>
                                VIBE CHECK
                            </Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                                {VIBE_OPTIONS.map((v) => (
                                    <TouchableOpacity
                                        key={v.value}
                                        onPress={() => setTagline(v.value)}
                                        activeOpacity={0.8}
                                        style={{
                                            paddingHorizontal: 16,
                                            paddingVertical: 8,
                                            borderRadius: 50,
                                            backgroundColor: tagline === v.value ? '#4B5FD5' : '#F3F4F6',
                                            borderWidth: tagline === v.value ? 0 : 1,
                                            borderColor: '#E5E7EB',
                                        }}
                                    >
                                        <Text style={{
                                            fontSize: 12,
                                            fontFamily: 'PlusJakartaSans_700Bold',
                                            color: tagline === v.value ? '#FFFFFF' : '#6B7280',
                                            letterSpacing: 0.5,
                                        }}>
                                            {v.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>

                    {/* ── Kategori ── */}
                    <View style={{ marginHorizontal: 20, marginBottom: 24 }}>
                        <Text style={{ fontSize: 11, fontFamily: 'PlusJakartaSans_700Bold', color: '#9CA3AF', letterSpacing: 1.2, marginBottom: 12 }}>
                            CATEGORIES
                        </Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {KATEGORI_OPTIONS.map((k) => (
                                <TouchableOpacity
                                    key={k}
                                    onPress={() => setKategori(k)}
                                    activeOpacity={0.8}
                                    style={{
                                        paddingHorizontal: 16,
                                        paddingVertical: 8,
                                        borderRadius: 50,
                                        backgroundColor: kategori === k ? '#EEF0FF' : '#F3F4F6',
                                        borderWidth: 1,
                                        borderColor: kategori === k ? '#4B5FD5' : '#E5E7EB',
                                    }}
                                >
                                    <Text style={{
                                        fontSize: 13,
                                        fontFamily: 'PlusJakartaSans_600SemiBold',
                                        color: kategori === k ? '#4B5FD5' : '#6B7280',
                                    }}>
                                        {k}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* ── Lokasi ── */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        marginHorizontal: 20,
                        marginBottom: 40,
                        backgroundColor: '#FFFFFF',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        height: 50,
                        shadowColor: '#C5CEEA',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 6,
                        elevation: 2,
                    }}>
                        <Ionicons name="location-outline" size={18} color="#9CA3AF" />
                        <TextInput
                            style={{ flex: 1, fontSize: 14, fontFamily: 'PlusJakartaSans_400Regular', color: '#111827' }}
                            placeholder="Add location (optional)"
                            placeholderTextColor="#C0C6D4"
                            value={lokasi}
                            onChangeText={setLokasi}
                        />
                    </View>
                </ScrollView>

                {/* ── Toast Notification ── */}
                <Animated.View
                    style={{
                        position: 'absolute',
                        bottom: 32,
                        alignSelf: 'center',
                        opacity: toastOpacity,
                        transform: [{ translateY: toastY }],
                        backgroundColor: '#22C55E',
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        borderRadius: 50,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        shadowColor: '#16A34A',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 10,
                        elevation: 8,
                    }}
                    pointerEvents="none"
                >
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontFamily: 'PlusJakartaSans_600SemiBold' }}>
                        {initialPost ? 'Postingan berhasil diedit!' : 'Postingan berhasil di-post!'}
                    </Text>
                </Animated.View>

            </KeyboardAvoidingView>
        </Modal>
    );
}
