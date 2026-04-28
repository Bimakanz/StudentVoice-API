import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPostById, getPosts, likePost, repostPost, deletePost } from '@/services/postService';
import { getUser, User } from '@/services/authService';
import { API_BASE_URL } from '@/constants/api';
import CreatePostModal from '@/components/CreatePostModal';

const STORAGE_BASE_URL = API_BASE_URL.replace('/api', '');
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function DetailPostScreen() {
    const { id } = useLocalSearchParams();
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    
    // State untuk interaksi
    const [liked, setLiked] = useState(false);
    const [likes, setLikes] = useState(0);
    const [reposted, setReposted] = useState(false);
    const [reposts, setReposts] = useState(0);

    // State untuk Zoom Gambar
    const [isImageViewVisible, setIsImageViewVisible] = useState(false);

    // State untuk galeri di bawahnya
    const [otherPosts, setOtherPosts] = useState<any[]>([]);
    const [loadingOther, setLoadingOther] = useState(true);

    const [refreshing, setRefreshing] = useState(false);
    
    // State kepemilikan dan Modal
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isOptionsVisible, setIsOptionsVisible] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

    useEffect(() => {
        getUser().then(setCurrentUser);
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchPostDetail(), fetchOtherPosts()]);
        setRefreshing(false);
    };

    useEffect(() => {
        if (id) {
            fetchPostDetail();
            fetchOtherPosts();
        }
    }, [id]);

    const fetchPostDetail = async () => {
        setLoading(true);
        try {
            const data = await getPostById(id as string);
            setPost(data);
            setLiked(data.user_has_liked || false);
            setLikes(data.Like || 0);
            setReposted(data.user_has_reposted || false);
            setReposts(data.Repost || 0);
        } catch (error) {
            console.error('Failed to fetch post detail:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOtherPosts = async () => {
        setLoadingOther(true);
        try {
            const allPosts = await getPosts();
            const postsWithImages = allPosts
                .filter((p: any) => p.image != null && p.id.toString() !== id)
                .map((p: any) => ({
                    ...p,
                    cardHeight: Math.floor(Math.random() * (280 - 150 + 1)) + 150
                }));
            const shuffled = postsWithImages.sort(() => 0.5 - Math.random());
            setOtherPosts(shuffled);
        } catch (error) {
            console.error('Failed to fetch other posts:', error);
        } finally {
            setLoadingOther(false);
        }
    };

    const handleLike = async () => {
        if (liked) return;
        setLiked(true);
        setLikes((prev) => prev + 1);
        try {
            await likePost(post.id);
        } catch (error: any) {
            if (error.message === 'ALREADY_LIKED') return;
            setLiked(false);
            setLikes((prev) => prev - 1);
        }
    };

    const handleRepost = async () => {
        if (reposted) return;
        setReposted(true);
        setReposts((prev) => prev + 1);
        try {
            await repostPost(post.id);
        } catch (error: any) {
            if (error.message === 'ALREADY_REPOSTED') return;
            setReposted(false);
            setReposts((prev) => prev - 1);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deletePost(post.id);
            setIsDeleteModalVisible(false);
            setShowDeleteSuccess(true);
            setTimeout(() => {
                setShowDeleteSuccess(false);
                router.back();
            }, 1500);
        } catch (error: any) {
            console.error('Delete error', error);
            setIsDeleting(false);
            Alert.alert('Error', error.message || 'Gagal menghapus postingan');
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#4B5FD5" />
            </SafeAreaView>
        );
    }

    if (!post) {
        return (
            <SafeAreaView style={{marginTop:100, flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontFamily: 'PlusJakartaSans_400Regular', color: '#9CA3AF' }}>Postingan tidak ditemukan.</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
                    <Text style={{ fontFamily: 'PlusJakartaSans_700Bold', color: '#4B5FD5' }}>Kembali</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );  
    }

    const leftColumn = otherPosts.filter((_, i) => i % 2 === 0);
    const rightColumn = otherPosts.filter((_, i) => i % 2 !== 0);
    const rows = Array.from({ length: Math.max(leftColumn.length, rightColumn.length) }).map((_, i) => ({
        left: leftColumn[i],
        right: rightColumn[i],
        id: i.toString()
    }));

    const avatarUri = post.user?.avatar 
        ? `${STORAGE_BASE_URL}/storage/${post.user.avatar}`
        : 'https://ui-avatars.com/api/?name=' + (post.user?.name || 'User') + '&background=4B5FD5&color=fff';

    const imageUri = post.image 
        ? `${STORAGE_BASE_URL}/storage/${post.image}`
        : undefined;

    const renderHeader = () => (
        <View>
            {/* ── DETAIL POST UTAMA ── */}
            <View style={{ marginBottom: 32 }}>
                {/* Gambar Post Utama - Lebih Kecil & Bisa di Click */}
                {imageUri ? (
                    <TouchableOpacity 
                        activeOpacity={0.9} 
                        onPress={() => setIsImageViewVisible(true)}
                        style={{
                            width: '95%',
                            alignSelf: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.1,
                            shadowRadius: 10,
                            elevation: 5,
                            borderRadius: 24,
                            marginTop: 8,
                        }}
                    >
                        <Image
                            source={{ uri: imageUri }}
                            style={{
                                width: '100%',
                                aspectRatio: 4 / 5, // Lebih pendek sedikit
                                backgroundColor: '#F3F4F6',
                                borderRadius: 24,
                            }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                ) : null}

                {/* Konten Postingan */}
                <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
                    {/* Interaksi: Like & Repost (Dipindah ke atas) */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 24,
                        gap: 24
                    }}>
                        <TouchableOpacity 
                            onPress={handleLike}
                            activeOpacity={liked ? 1 : 0.7}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                        >
                            <Ionicons name={liked ? "heart" : "heart-outline"} size={26} color={liked ? "#EF4444" : "#9CA3AF"} />
                            <Text style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold', color: '#6B7280' }}>{likes}</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            onPress={handleRepost}
                            activeOpacity={reposted ? 1 : 0.7}
                            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                        >
                            <Ionicons name="repeat-outline" size={28} color={reposted ? "#4B5FD5" : "#9CA3AF"} />
                            <Text style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold', color: '#6B7280' }}>{reposts}</Text>
                        </TouchableOpacity>

                        {/* Options Button (3-dots) */}
                        {currentUser && post?.user?.id === currentUser.id && (
                            <TouchableOpacity
                                onPress={() => setIsOptionsVisible(true)}
                                activeOpacity={0.7}
                                style={{
                                    marginLeft: 'auto', // Dorong ke ujung kanan
                                    padding: 8,
                                }}
                            >
                                <Ionicons name="ellipsis-horizontal" size={24} color="#9CA3AF" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Info Pemilik Post */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <Image
                                source={{ uri: avatarUri }}
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 24,
                                    backgroundColor: '#E5E7EB',
                                }}
                            />
                            <View>
                                <Text style={{
                                    fontSize: 16,
                                    fontFamily: 'PlusJakartaSans_700Bold',
                                    color: '#111827',
                                }}>
                                    {post.user?.name || 'Unknown'}
                                </Text>
                                {post.Lokasi ? (
                                    <Text style={{
                                        fontSize: 13,
                                        fontFamily: 'PlusJakartaSans_400Regular',
                                        color: '#9CA3AF',
                                        marginTop: 2
                                    }}>
                                        <Ionicons name="location-outline" size={12} /> {post.Lokasi}
                                    </Text>
                                ) : null}
                            </View>
                        </View>

                        {/* Badge Tagline */}
                        {post.Tagline && (
                            <View style={{
                                backgroundColor: '#EEF0FF',
                                borderRadius: 50,
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                            }}>
                                <Text style={{
                                    fontSize: 12,
                                    fontFamily: 'PlusJakartaSans_700Bold',
                                    color: '#4B5FD5',
                                    letterSpacing: 0.5,
                                }}>
                                    {post.Tagline.toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Caption Text */}
                    <Text style={{
                        fontSize: 16,
                        fontFamily: 'PlusJakartaSans_400Regular',
                        color: '#1F2937',
                        lineHeight: 24,
                        marginBottom: 16
                    }}>
                        {post.Post}
                    </Text>

                    {/* Kategori / Hashtag */}
                    {post.Kategori && (
                        <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                            <Text style={{
                                fontSize: 14,
                                fontFamily: 'PlusJakartaSans_600SemiBold',
                                color: '#4B5FD5',
                            }}>
                                {post.Kategori}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Title Masonry */}
            <View style={{ paddingHorizontal: 16, backgroundColor: '#F8F9FB', paddingTop: 32, paddingBottom: 12, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}>
                <Text style={{
                    fontSize: 20,
                    fontFamily: 'PlusJakartaSans_800ExtraBold',
                    color: '#111827',
                    textAlign: 'center',
                    marginBottom: 10,
                }}>
                    More to explore
                </Text>
            </View>
        </View>
    );

    const renderEmpty = () => {
        if (loadingOther && !refreshing) {
            return (
                <View style={{ backgroundColor: '#F8F9FB', paddingBottom: 40 }}>
                    <ActivityIndicator size="large" color="#4B5FD5" />
                </View>
            );
        }
        return null;
    };

    const renderRow = ({ item }: { item: any }) => (
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, backgroundColor: '#F8F9FB', marginBottom: 12 }}>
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
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            {/* Floating Back Button */}
            <TouchableOpacity
                onPress={() => router.back()}
                activeOpacity={0.8}
                style={{
                    position: 'absolute',
                    top: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 30 : 40) : 55,
                    left: 20,
                    width: 44, 
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 50,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 6,
                    elevation: 4,
                }}
            >
                <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>

            <FlatList
                data={rows}
                keyExtractor={(item) => item.id}
                renderItem={renderRow}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ 
                    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 15 : 40) : 55,
                    paddingBottom: 60, 
                    backgroundColor: '#F8F9FB' 
                }}
                style={{ backgroundColor: '#FFFFFF' }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4B5FD5']} />
                }
            />

            {/* Modal untuk Full Screen Image Zoom */}
            <Modal visible={isImageViewVisible} transparent={true} animationType="fade" onRequestClose={() => setIsImageViewVisible(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)' }}>
                    <TouchableOpacity 
                        style={{ position: 'absolute', top: 50, right: 20, zIndex: 100, padding: 10 }} 
                        onPress={() => setIsImageViewVisible(false)}
                    >
                        <Ionicons name="close" size={32} color="white" />
                    </TouchableOpacity>
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
                        maximumZoomScale={5}
                        minimumZoomScale={1}
                        showsHorizontalScrollIndicator={false}
                        showsVerticalScrollIndicator={false}
                    >
                        {imageUri && (
                            <Image
                                source={{ uri: imageUri }}
                                style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
                                resizeMode="contain"
                            />
                        )}
                    </ScrollView>
                </View>
            </Modal>

            {/* Modal Options (Edit / Hapus) */}
            <Modal visible={isOptionsVisible} transparent animationType="fade" onRequestClose={() => setIsOptionsVisible(false)}>
                <TouchableOpacity 
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} 
                    activeOpacity={1} 
                    onPress={() => setIsOptionsVisible(false)}
                >
                    <View style={{ backgroundColor: '#FFFFFF', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
                        <TouchableOpacity 
                            onPress={() => { setIsOptionsVisible(false); setIsEditModalVisible(true); }}
                            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' }}
                        >
                            <Ionicons name="pencil" size={20} color="#111827" />
                            <Text style={{ fontSize: 16, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#111827' }}>Edit Postingan</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => { setIsOptionsVisible(false); setIsDeleteModalVisible(true); }}
                            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 12 }}
                        >
                            <Ionicons name="trash" size={20} color="#EF4444" />
                            <Text style={{ fontSize: 16, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#EF4444' }}>Hapus Postingan</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal visible={isDeleteModalVisible} transparent animationType="fade" onRequestClose={() => setIsDeleteModalVisible(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <View style={{ width: '100%', backgroundColor: '#FFF', borderRadius: 24, padding: 24, alignItems: 'center' }}>
                        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                            <Ionicons name="trash-outline" size={32} color="#EF4444" />
                        </View>
                        <Text style={{ fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827', marginBottom: 8 }}>Hapus Postingan?</Text>
                        <Text style={{ fontSize: 14, fontFamily: 'PlusJakartaSans_400Regular', color: '#6B7280', textAlign: 'center', marginBottom: 24 }}>
                            Tindakan ini tidak dapat dibatalkan. Postingan akan dihapus selamanya.
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
                            <TouchableOpacity 
                                onPress={() => setIsDeleteModalVisible(false)}
                                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center' }}
                            >
                                <Text style={{ color: '#4B5563', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Batal</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={handleDelete}
                                disabled={isDeleting}
                                style={{ flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#EF4444', alignItems: 'center' }}
                            >
                                {isDeleting ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={{ color: '#FFF', fontFamily: 'PlusJakartaSans_600SemiBold' }}>Hapus</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Notifikasi Hapus Sukses */}
            {showDeleteSuccess && (
                <View style={{ position: 'absolute', top: 50, alignSelf: 'center', backgroundColor: '#22C55E', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 50, flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 100 }}>
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontFamily: 'PlusJakartaSans_600SemiBold' }}>Postingan berhasil dihapus</Text>
                </View>
            )}

            {/* Modal Edit Postingan */}
            <CreatePostModal 
                visible={isEditModalVisible} 
                onClose={() => setIsEditModalVisible(false)} 
                onPostSuccess={onRefresh}
                initialPost={post}
            />

        </View>
    );
}
