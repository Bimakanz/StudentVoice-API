import { Ionicons } from '@expo/vector-icons';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { fetchNews, NewsItem, formatTimeAgo } from '@/services/newsService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ExploreTab() {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [trending, setTrending] = useState<NewsItem[]>([]);
    const [recent, setRecent] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadNews = async () => {
        setLoading(true);
        const data = await fetchNews();
        if (data && data.length > 0) {
            setNews(data);
            setTrending(data.slice(0, 5)); // 5 Trending
            setRecent(data.slice(5)); // Sisanya recent
        }
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            if (news.length === 0) {
                loadNews();
            }
        }, [news.length])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadNews();
        setRefreshing(false);
    };

    const renderTrendingItem = ({ item }: { item: NewsItem }) => (
        <TouchableOpacity
            activeOpacity={0.9}
            style={{
                width: SCREEN_WIDTH * 0.82,
                height: 420,
                marginRight: 16,
                borderRadius: 28,
                overflow: 'hidden',
                backgroundColor: '#111827',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.2,
                shadowRadius: 12,
                elevation: 8,
            }}
        >
            <Image
                source={{ uri: item.image }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
            />
            {/* Dark Overlay for Text Visibility */}
            <View
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '50%',
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    paddingHorizontal: 20,
                    paddingBottom: 24,
                    justifyContent: 'flex-end',
                }}
            >
                {/* Badge Category */}
                <View style={{ alignSelf: 'flex-start', backgroundColor: '#FFE4E6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 50, marginBottom: 12 }}>
                    <Text style={{ fontSize: 11, fontFamily: 'PlusJakartaSans_700Bold', color: '#E11D48', letterSpacing: 0.8 }}>
                        {item.category}
                    </Text>
                </View>

                {/* Title */}
                <Text style={{ fontSize: 22, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#FFFFFF', lineHeight: 30, marginBottom: 14 }} numberOfLines={3}>
                    {item.title}
                </Text>

                {/* Time */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="time-outline" size={15} color="#D1D5DB" />
                    <Text style={{ fontSize: 13, fontFamily: 'PlusJakartaSans_500Medium', color: '#D1D5DB' }}>
                        {formatTimeAgo(item.pubDate)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderRecentItem = ({ item }: { item: NewsItem }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 24,
                marginBottom: 28,
                gap: 20,
            }}
        >
            <View style={{ flex: 1 }}>
                {/* Top Info */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Text style={{ fontSize: 11, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#4B5FD5', letterSpacing: 0.8 }}>
                        {item.category}
                    </Text>
                    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#D1D5DB' }} />
                    <Text style={{ fontSize: 12, fontFamily: 'PlusJakartaSans_500Medium', color: '#6B7280' }}>
                        {item.source}
                    </Text>
                </View>

                {/* Title */}
                <Text style={{ fontSize: 16, fontFamily: 'PlusJakartaSans_700Bold', color: '#111827', lineHeight: 24 }} numberOfLines={3}>
                    {item.title}
                </Text>
            </View>
            
            {/* Thumbnail */}
            <Image
                source={{ uri: item.image }}
                style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: '#E5E7EB' }}
                resizeMode="cover"
            />
        </TouchableOpacity>
    );

    const renderHeader = () => (
        <View style={{ paddingBottom: 12 }}>
            {/* Header Jelajahi Berita & Search Bar */}
            <View style={{ paddingHorizontal: 24, marginBottom: 32, marginTop: 16 }}>
                <Text style={{ fontSize: 32, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#111827', marginBottom: 20 }}>
                    Jelajahi Berita
                </Text>
                
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#F3F4F6',
                    borderRadius: 50,
                    paddingHorizontal: 20,
                    height: 54,
                }}>
                    <Ionicons name="search-outline" size={20} color="#9CA3AF" style={{ marginRight: 12 }} />
                    <TextInput
                        style={{
                            flex: 1,
                            fontSize: 15,
                            fontFamily: 'PlusJakartaSans_500Medium',
                            color: '#111827',
                            height: '100%',
                            marginTop: 2, // Biar teksnya kelihatan lebih di tengah vertikal dengan icon
                        }}
                        placeholder="Cari topik, berita, atau tren..."
                        placeholderTextColor="#9CA3AF"
                    />
                </View>
            </View>

            {/* Title Trending */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Ionicons name="trending-up" size={26} color="#D97706" />
                    <Text style={{ fontSize: 24, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#111827' }}>
                        Trending
                    </Text>
                </View>
                <TouchableOpacity>
                    <Text style={{ fontSize: 15, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#4B5FD5' }}>
                        Lihat Semua
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Horizontal List Trending */}
            {trending.length > 0 ? (
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingLeft: 24, paddingRight: 8 }}
                    data={trending}
                    keyExtractor={(item) => item.id}
                    renderItem={renderTrendingItem}
                    decelerationRate="fast"
                    snapToInterval={SCREEN_WIDTH * 0.82 + 16}
                />
            ) : null}

            {/* Title Recent */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginTop: 44, marginBottom: 24 }}>
                <Text style={{ fontSize: 22, fontFamily: 'PlusJakartaSans_800ExtraBold', color: '#111827' }}>
                    Berita Terbaru
                </Text>
                <TouchableOpacity style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="funnel" size={18} color="#9CA3AF" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderEmpty = () => {
        if (loading) {
            return (
                <View style={{ marginTop: 100, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#4B5FD5" />
                    <Text style={{ marginTop: 16, fontFamily: 'PlusJakartaSans_500Medium', color: '#6B7280' }}>
                        Memuat berita hangat...
                    </Text>
                </View>
            );
        }
        return (
            <View style={{ alignItems: 'center', marginTop: 100 }}>
                <Ionicons name="newspaper-outline" size={64} color="#D1D5DB" />
                <Text style={{ marginTop: 16, fontFamily: 'PlusJakartaSans_600SemiBold', color: '#6B7280' }}>
                    Gagal memuat berita.
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />
            <FlatList
                data={recent}
                keyExtractor={(item) => item.id}
                renderItem={renderRecentItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={{ paddingVertical: 24, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4B5FD5']} />
                }
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
            />
        </SafeAreaView>
    );
}
