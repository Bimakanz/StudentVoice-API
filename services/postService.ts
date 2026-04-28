import { API_BASE_URL } from '@/constants/api';
import { getToken } from '@/services/authService';
import { Platform } from 'react-native';

export type CreatePostData = {
    post: string;         // teks utama
    image?: string;       // uri lokal gambar
    imageName?: string;   // nama file
    imageType?: string;   // mime type
    tagline: string;      // Senang | Sedih | Marah | Biasa | Curhat
    kategori: string;     // #Belajar | #Curhat | #Epeyepe | #Mager
    lokasi: string;
};

export const createPost = async (data: CreatePostData) => {
    const token = await getToken();

    const formData = new FormData();
    formData.append('Post', data.post);
    formData.append('Caption', data.post); // Caption = sama dengan Post
    formData.append('Tagline', data.tagline);
    formData.append('Kategori', data.kategori);
    formData.append('Lokasi', data.lokasi || 'Tidak diketahui');

    if (data.image) {
        // Ambil nama file dari URI jika imageName tidak tersedia
        const uriParts = data.image.split('/');
        const fallbackName = uriParts[uriParts.length - 1] || 'photo.jpg';
        const fileName = data.imageName && data.imageName !== 'photo.jpg'
            ? data.imageName
            : fallbackName;

        if (Platform.OS === 'web') {
            // Pada Web, ubah URL base64/blob dari expo-image-picker menjadi Blob beneran
            const blobRes = await fetch(data.image);
            const blob = await blobRes.blob();
            formData.append('image', blob, fileName);
        } else {
            formData.append('image', {
                uri: data.image,
                name: fileName,
                type: data.imageType ?? 'image/jpeg',
            } as any);
        }
    }

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                // Content-Type JANGAN diset manual saat pakai FormData
            },
            body: formData,
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau IP server.');
    }

    const json = await res.json();
    if (!res.ok) {
        const firstError = json.errors
            ? Object.values(json.errors as Record<string, string[]>)[0][0]
            : json.message;
        throw new Error(firstError);
    }

    return json;
};

export const editPost = async (id: string | number, data: CreatePostData) => {
    const token = await getToken();

    const formData = new FormData();
    formData.append('_method', 'PUT'); // Laravel requirement for multipart form data on PUT
    formData.append('Post', data.post);
    formData.append('Caption', data.post);
    formData.append('Tagline', data.tagline);
    formData.append('Kategori', data.kategori);
    formData.append('Lokasi', data.lokasi || 'Tidak diketahui');

    // Cek apakah user mengupload gambar BARU (uri lokal, bukan URL storage dari API)
    if (data.image && !data.image.startsWith('http')) {
        const uriParts = data.image.split('/');
        const fallbackName = uriParts[uriParts.length - 1] || 'photo.jpg';
        const fileName = data.imageName && data.imageName !== 'photo.jpg'
            ? data.imageName
            : fallbackName;

        if (Platform.OS === 'web') {
            const blobRes = await fetch(data.image);
            const blob = await blobRes.blob();
            formData.append('image', blob, fileName);
        } else {
            formData.append('image', {
                uri: data.image,
                name: fileName,
                type: data.imageType ?? 'image/jpeg',
            } as any);
        }
    }

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts/${id}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
            body: formData,
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau IP server.');
    }

    const json = await res.json();
    if (!res.ok) {
        const firstError = json.errors
            ? Object.values(json.errors as Record<string, string[]>)[0][0]
            : json.message;
        throw new Error(firstError);
    }

    return json;
};

export const deletePost = async (id: string | number) => {
    const token = await getToken();

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server.');
    }

    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Gagal menghapus postingan');
    
    return json;
};

export const likePost = async (id: number | string) => {
    const token = await getToken();
    const res = await fetch(`${API_BASE_URL}/posts/${id}/like`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        },
    });
    const json = await res.json();
    if (res.status === 409) throw new Error('ALREADY_LIKED');
    if (!res.ok) throw new Error(json.message || 'Failed to like post');
    return json;
};

export const repostPost = async (id: number | string) => {
    const token = await getToken();
    const res = await fetch(`${API_BASE_URL}/posts/${id}/repost`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        },
    });
    const json = await res.json();
    if (res.status === 409) throw new Error('ALREADY_REPOSTED');
    if (!res.ok) throw new Error(json.message || 'Failed to repost post');
    return json;
};

export const getPosts = async () => {
    const token = await getToken();

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau IP server.');
    }

    const json = await res.json();
    if (!res.ok) {
        throw new Error(json.message || 'Failed to fetch posts');
    }
    return json.data.data; // based on Laravel pagination response
};

export const getMyPosts = async () => {
    const token = await getToken();

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts/my-posts`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau IP server.');
    }

    const json = await res.json();
    if (!res.ok) {
        throw new Error(json.message || 'Failed to fetch my posts');
    }
    return json.data; // not paginated
};

export const getPostById = async (id: number | string) => {
    const token = await getToken();

    let res: Response;
    try {
        res = await fetch(`${API_BASE_URL}/posts/${id}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
            },
        });
    } catch (networkError) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau IP server.');
    }

    const json = await res.json();
    if (!res.ok) {
        throw new Error(json.message || 'Failed to fetch post details');
    }
    return json.data;
};
