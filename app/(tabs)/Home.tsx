import { Ionicons } from '@expo/vector-icons';
import React, { useState, useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUser, User } from '@/services/authService';
import { getPosts } from '@/services/postService';
import CreatePostModal from '@/components/CreatePostModal';
import PostCard from '@/components/PostCard';
import { API_BASE_URL } from '@/constants/api';

// Ambil base URL tanpa /api untuk storage
const STORAGE_BASE_URL = API_BASE_URL.replace('/api', '');

export default function HomeTab() {
    const [user, setUser] = useState<User | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [posts, setPosts] = useState<any[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPosts = async () => {
        setLoadingPosts(true);
        try {
            const data = await getPosts();
            setPosts(data);
        } catch (error) {
            console.error('Failed to fetch posts:', error);
        } finally {
            setLoadingPosts(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            getUser().then(setUser);
            fetchPosts();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchPosts();
        setRefreshing(false);
    };
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />

            {/* ── Top Bar ── */}
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    backgroundColor: '#F8F9FB',
                }}
            >
                {/* Hamburger */}
                <TouchableOpacity activeOpacity={0.7}>
                    <Ionicons name="menu-outline" size={26} color="#4B5FD5" />
                </TouchableOpacity>

                {/* Title */}
                <Text
                    style={{
                        fontSize: 18,
                        fontFamily: 'PlusJakartaSans_800ExtraBold',
                        color: '#4B5FD5',
                        letterSpacing: 0.3,
                    }}
                >
                    VibePulse
                </Text>

                {/* Avatar / Inisial */}
                <TouchableOpacity 
                    activeOpacity={0.8}
                    onPress={() => router.push('/(tabs)/Profile')}
                >
                    {user?.avatar ? (
                        <Image
                            source={{ uri: user.avatar }}
                            style={{ width: 38, height: 38, borderRadius: 19 }}
                        />
                    ) : (
                        <View
                            style={{
                                width: 38,
                                height: 38,
                                borderRadius: 19,
                                backgroundColor: '#4B5FD5',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold' }}>
                                {user?.initials ?? '?'}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* ── Feed Area ── */}
            <FlatList
                data={posts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 16,
                    paddingTop: 8,
                    paddingBottom: 120,
                }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4B5FD5']} />
                }
                ListEmptyComponent={
                    loadingPosts && !refreshing ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 120 }}>
                            <ActivityIndicator size="large" color="#4B5FD5" />
                        </View>
                    ) : (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 120, gap: 14 }}>
                            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#EEF0FF', justifyContent: 'center', alignItems: 'center', marginBottom: 4 }}>
                                <Ionicons name="newspaper-outline" size={32} color="#4B5FD5" />
                            </View>
                            <Text style={{ fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', color: '#1F2937' }}>
                                Belum ada postingan
                            </Text>
                            <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_400Regular', color: '#9CA3AF', textAlign: 'center', lineHeight: 20, paddingHorizontal: 32 }}>
                                Postingan dari komunitas akan muncul di sini.
                            </Text>
                        </View>
                    )
                }
                renderItem={({ item: post }) => {
                    const avatarUri = post.user?.avatar 
                        ? `${STORAGE_BASE_URL}/storage/${post.user.avatar}`
                        : 'https://ui-avatars.com/api/?name=' + (post.user?.name || 'User') + '&background=4B5FD5&color=fff';

                    const imageUri = post.image 
                        ? `${STORAGE_BASE_URL}/storage/${post.image}`
                        : undefined;

                    return (
                        <PostCard
                            postId={post.id}
                            user={{
                                name: post.user?.name || 'Unknown',
                                location: post.Lokasi,
                                avatar: { uri: avatarUri },
                            }}
                            badge={post.Tagline?.toUpperCase()}
                            image={imageUri ? { uri: imageUri } : undefined}
                            content={post.Post}
                            hashtags={[post.Kategori]}
                            likeCount={post.Like || 0}
                            repostCount={post.Repost || 0}
                            initialLiked={post.user_has_liked ?? false}
                            initialReposted={post.user_has_reposted ?? false}
                        />
                    );
                }}
            />

            {/* ── FAB (Floating Action Button) ── */}
            <TouchableOpacity
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
                style={{
                    position: 'absolute',
                    bottom: 100,
                    right: 20,
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    backgroundColor: '#4B5FD5',
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: '#4B5FD5',
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.4,
                    shadowRadius: 12,
                    elevation: 8,
                }}
            >
                <Ionicons name="pencil" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            {/* ── Create Post Modal ── */}
            <CreatePostModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onPostSuccess={fetchPosts}
            />
        </SafeAreaView>
    );
}
