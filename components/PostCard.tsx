import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
    Image,
    ImageSourcePropType,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// ─── Types ───────────────────────────────────────────────────────────────────

export type PostCardProps = {
    /** ID Post dari Database */
    postId: number;
    /** Data pengguna */
    user: {
        name: string;
        location?: string;
        avatar: ImageSourcePropType;
    };
    /** Label badge di sudut kanan atas (misalnya "PRODUCTIVE") */
    badge?: string;
    /** Warna badge, default biru muda */
    badgeColor?: string;
    /** Warna teks badge, default biru tua */
    badgeTextColor?: string;
    /** Gambar konten postingan (opsional) */
    image?: ImageSourcePropType;
    /** Teks isi postingan */
    content: string;
    /** Daftar hashtag, contoh: ['#Project', '#Design'] */
    hashtags?: string[];
    /** Jumlah like awal */
    likeCount?: number;
    /** Jumlah repost awal */
    repostCount?: number;
    /** Apakah user yang login sudah like post ini? */
    initialLiked?: boolean;
    /** Apakah user yang login sudah repost post ini? */
    initialReposted?: boolean;
};

// ─── Component ───────────────────────────────────────────────────────────────
import { likePost, repostPost } from '@/services/postService';

export default function PostCard({
    postId,
    user,
    badge,
    badgeColor = '#EEF0FF',
    badgeTextColor = '#4B5FD5',
    image,
    content,
    hashtags = [],
    likeCount = 0,
    repostCount = 0,
    initialLiked = false,
    initialReposted = false,
}: PostCardProps) {
    const [liked, setLiked] = useState(initialLiked);
    const [likes, setLikes] = useState(likeCount);
    const [reposted, setReposted] = useState(initialReposted);
    const [reposts, setReposts] = useState(repostCount);

    // Update local state jika props dari parent berubah (contoh saat refetch dari Home)
    useEffect(() => {
        setLiked(initialLiked);
        setLikes(likeCount);
        setReposted(initialReposted);
        setReposts(repostCount);
    }, [initialLiked, likeCount, initialReposted, repostCount]);

    const handleLike = async () => {
        // Jika sudah liked, tidak lakukan apapun
        if (liked) return;

        // Optimistic UI update
        setLiked(true);
        setLikes((prev) => prev + 1);
        try {
            await likePost(postId);
        } catch (error: any) {
            if (error.message === 'ALREADY_LIKED') {
                // Server konfirmasi sudah liked — biarkan state tetap liked
                return;
            }
            // Error lain — revert
            setLiked(false);
            setLikes((prev) => prev - 1);
            console.error('Failed to like post:', error);
        }
    };

    const handleRepost = async () => {
        // Jika sudah reposted, tidak lakukan apapun
        if (reposted) return;

        // Optimistic UI update
        setReposted(true);
        setReposts((prev) => prev + 1);
        try {
            await repostPost(postId);
        } catch (error: any) {
            if (error.message === 'ALREADY_REPOSTED') {
                // Server konfirmasi sudah reposted — biarkan state tetap reposted
                return;
            }
            // Error lain — revert
            setReposted(false);
            setReposts((prev) => prev - 1);
            console.error('Failed to repost post:', error);
        }
    };

    const formatCount = (n: number) =>
        n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;

    return (
        <View
            style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                marginBottom: 16,
                overflow: 'hidden',
                shadowColor: '#C5CEEA',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.18,
                shadowRadius: 12,
                elevation: 4,
            }}
        >
            {/* Bagian utama Card yang bisa diklik */}
            <TouchableOpacity 
                activeOpacity={0.8}
                onPress={() => router.push({ pathname: '/detailPost', params: { id: postId } })}
            >
                {/* ── Header: Avatar + Nama + Badge ── */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingHorizontal: 16,
                        paddingTop: 14,
                        paddingBottom: 12,
                    }}
                >
                    {/* Avatar + Info */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Image
                            source={user.avatar}
                            style={{
                                width: 42,
                                height: 42,
                                borderRadius: 50,
                                backgroundColor: '#E5E7EB',
                            }}
                        />
                        <View>
                            <Text
                                style={{
                                    fontSize: 14,
                                    fontFamily: 'PlusJakartaSans_700Bold',
                                    color: '#111827',
                                }}
                            >
                                {user.name}
                            </Text>
                            {user.location ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 }}>
                                    <Ionicons name="location-outline" size={11} color="#9CA3AF" />
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontFamily: 'PlusJakartaSans_400Regular',
                                            color: '#9CA3AF',
                                        }}
                                    >
                                        {user.location}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    </View>

                    {/* Badge */}
                    {badge ? (
                        <View
                            style={{
                                backgroundColor: badgeColor,
                                borderRadius: 50,
                                paddingHorizontal: 10,
                                paddingVertical: 4,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 10,
                                    fontFamily: 'PlusJakartaSans_700Bold',
                                    color: badgeTextColor,
                                    letterSpacing: 0.8,
                                }}
                            >
                                {badge}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {/* ── Gambar Postingan ── */}
                {image ? (
                    <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
                        <Image
                            source={image}
                            style={{
                                width: '100%',
                                height: 200,
                                borderRadius: 16,
                                backgroundColor: '#F3F4F6',
                            }}
                            resizeMode="cover"
                        />
                    </View>
                ) : null}

                {/* ── Konten Teks ── */}
                <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
                    <Text
                        style={{
                            fontSize: 14,
                            fontFamily: 'PlusJakartaSans_400Regular',
                            color: '#1F2937',
                            lineHeight: 22,
                        }}
                    >
                        {content}
                    </Text>

                    {/* ── Hashtag ── */}
                    {hashtags.length > 0 ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                            {hashtags.map((tag) => (
                                <Text
                                    key={tag}
                                    style={{
                                        fontSize: 13,
                                        fontFamily: 'PlusJakartaSans_600SemiBold',
                                        color: '#4B5FD5',
                                    }}
                                >
                                    {tag}
                                </Text>
                            ))}
                        </View>
                    ) : null}
                </View>
            </TouchableOpacity>

            {/* ── Action Bar ── */}
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 16,
                    paddingTop: 14,
                    paddingBottom: 14,
                    borderTopWidth: 1,
                    borderTopColor: '#F3F4F6',
                    marginTop: 12,
                    gap: 20,
                }}
            >
                {/* Like */}
                <TouchableOpacity
                    onPress={handleLike}
                    activeOpacity={liked ? 1 : 0.7}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                >
                    <Ionicons
                        name={liked ? 'heart' : 'heart-outline'}
                        size={20}
                        color={liked ? '#EF4444' : '#9CA3AF'}
                    />
                    <Text
                        style={{
                            fontSize: 13,
                            fontFamily: 'PlusJakartaSans_500Medium',
                            color: '#9CA3AF',
                        }}
                    >
                        {formatCount(likes)}
                    </Text>
                </TouchableOpacity>

                {/* Kembalikan space di antara Comment (dihapus) -> Repost */}
                
                {/* Repost */}
                <TouchableOpacity
                    onPress={handleRepost}
                    activeOpacity={reposted ? 1 : 0.7}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                >

                    <Ionicons 
                        name="repeat-outline" 
                        size={21} 
                        color={reposted ? '#4B5FD5' : '#9CA3AF'} 
                    />
                    <Text
                        style={{
                            fontSize: 13,
                            fontFamily: 'PlusJakartaSans_500Medium',
                            color: '#9CA3AF',
                        }}
                    >
                        {formatCount(reposts)}
                    </Text>
                </TouchableOpacity>

                {/* Share — di kanan */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={{ marginLeft: 'auto' }}
                >
                    <Ionicons name="share-social-outline" size={20} color="#9CA3AF" />
                </TouchableOpacity>
            </View>
        </View>
    );
}
