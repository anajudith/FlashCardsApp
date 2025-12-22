
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

const AuthContext = createContext<any>(null);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<string | null>(null);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        const checkUser = async () => {
            const userToken = await AsyncStorage.getItem('userToken');
            setUser(userToken);

            const inAuthGroup = segments[0] === '(auth)';

            if (userToken && inAuthGroup) {
                router.replace('/(tabs)');
            } else if (!userToken && !inAuthGroup) {
                router.replace('/login');
            }
        };

        checkUser();
    }, [user, segments]);

    const logout = async () => {
        await AsyncStorage.removeItem('userToken');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
