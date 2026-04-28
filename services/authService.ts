import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/constants/api';

// ─── Types ───────────────────────────────────────────────────────────────────

export type User = {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    bio?: string | null;
    initials: string;
};

export type AuthResponse = {
    message: string;
    token: string;
    user: User;
};

// ─── Token Helpers ────────────────────────────────────────────────────────────

export const saveToken = async (token: string) => {
    await AsyncStorage.setItem('auth_token', token);
};

export const getToken = async (): Promise<string | null> => {
    return await AsyncStorage.getItem('auth_token');
};

export const removeToken = async () => {
    try {
        await AsyncStorage.removeItem('auth_token');
    } catch (e) {}
};

export const saveUser = async (user: User) => {
    await AsyncStorage.setItem('auth_user', JSON.stringify(user));
};

export const getUser = async (): Promise<User | null> => {
    const raw = await AsyncStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
};

export const removeUser = async () => {
    try {
        await AsyncStorage.removeItem('auth_user');
    } catch (e) {}
};

// ─── Auth API Calls ───────────────────────────────────────────────────────────

export const register = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
        }),
    });

    const data = await res.json();

    if (!res.ok) {
        // Ambil pesan error pertama dari Laravel validation
        const firstError = data.errors
            ? Object.values(data.errors as Record<string, string[]>)[0][0]
            : data.message;
        throw new Error(firstError);
    }

    await saveToken(data.token);
    await saveUser(data.user);
    return data;
};

export const login = async (
    email: string,
    password: string
): Promise<AuthResponse> => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
        const firstError = data.errors
            ? Object.values(data.errors as Record<string, string[]>)[0][0]
            : data.message;
        throw new Error(firstError);
    }

    await saveToken(data.token);
    await saveUser(data.user);
    return data;
};

export const logout = async (): Promise<void> => {
    const token = await getToken();

    if (token) {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                },
            });
        } catch (error) {
            console.error('Logout API error:', error);
        }
    }

    await removeToken();
    await removeUser();
};

export const me = async (): Promise<User> => {
    const token = await getToken();

    const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    await saveUser(data.user);
    return data.user;
};

export const updateAvatar = async (imageUri: string): Promise<string> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const formData = new FormData();
    // @ts-ignore
    formData.append('avatar', {
        uri: imageUri,
        name: 'avatar.jpg',
        type: 'image/jpeg',
    });

    const res = await fetch(`${API_BASE_URL}/auth/avatar`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'multipart/form-data',
        },
        body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    // Update user in local storage
    const user = await getUser();
    if (user) {
        user.avatar = data.avatar;
        await saveUser(user);
    }

    return data.avatar;
};

export const updateBio = async (bio: string): Promise<User> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bio }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    await saveUser(data.user);
    return data.user;
};

export const updateProfileInfo = async (name: string, email: string, bio: string): Promise<User> => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');

    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, bio }),
    });

    let data;
    try {
        const text = await res.text();
        console.log("Raw Response dari updateProfile:", text);
        data = JSON.parse(text);
    } catch (e) {
        throw new Error('Gagal memproses response server. Server error.');
    }

    if (!res.ok) {
        const firstError = data.errors
            ? Object.values(data.errors as Record<string, string[]>)[0][0]
            : data.message;
        throw new Error(firstError);
    }

    await saveUser(data.user);
    return data.user;
};
