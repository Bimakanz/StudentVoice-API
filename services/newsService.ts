import { Alert } from 'react-native';

const RSS2JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=';

const RSS_FEEDS = [
    { url: 'https://www.cnnindonesia.com/teknologi/rss', category: 'TEKNOLOGI' },
    { url: 'https://www.cnnindonesia.com/ekonomi/rss', category: 'EKONOMI' },
    { url: 'https://www.cnnindonesia.com/hiburan/rss', category: 'HIBURAN' },
    { url: 'https://www.cnnindonesia.com/gaya-hidup/rss', category: 'GAYA HIDUP' },
];

export interface NewsItem {
    id: string;
    title: string;
    pubDate: string;
    link: string;
    image: string;
    description: string;
    category: string;
    source: string;
}

export const fetchNews = async (): Promise<NewsItem[]> => {
    try {
        let allNews: NewsItem[] = [];

        await Promise.all(
            RSS_FEEDS.map(async (feed) => {
                try {
                    const response = await fetch(`${RSS2JSON_API}${encodeURIComponent(feed.url)}`);
                    const data = await response.json();
                    
                    if (data.status === 'ok') {
                        const items = data.items.map((item: any) => ({
                            id: item.guid || item.link,
                            title: item.title,
                            pubDate: item.pubDate,
                            link: item.link,
                            image: item.enclosure?.link || item.thumbnail || '',
                            description: item.description?.replace(/<[^>]*>?/gm, '').trim() || '',
                            category: feed.category,
                            source: 'CNN Indonesia',
                        }));
                        allNews = [...allNews, ...items];
                    }
                } catch (e) {
                    console.error(`Gagal mengambil RSS dari ${feed.url}:`, e);
                }
            })
        );

        // Sort descending by date
        allNews.sort((a, b) => {
            const dateA = new Date(a.pubDate.replace(' ', 'T') + '+07:00').getTime();
            const dateB = new Date(b.pubDate.replace(' ', 'T') + '+07:00').getTime();
            return dateB - dateA;
        });

        // Filter out news without image and duplicates
        const uniqueNews = allNews.filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i && v.image !== '');

        return uniqueNews;
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
};

export const formatTimeAgo = (dateStr: string) => {
    const pubDate = new Date(dateStr.replace(' ', 'T') + '+07:00').getTime();
    const now = new Date().getTime();
    const diffInSeconds = Math.floor((now - pubDate) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} detik yang lalu`;
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari yang lalu`;
    
    const dateObj = new Date(pubDate);
    return `${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`;
};
