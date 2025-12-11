"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface User {
    email: string;
    is_active: boolean;
    mfa_enabled: boolean;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, email: string) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        // Load from local storage on mount
        const storedToken = localStorage.getItem("access_token");
        const storedEmail = localStorage.getItem("user_email");

        if (storedToken && storedEmail) {
            setToken(storedToken);
            setUser({ email: storedEmail, is_active: true, mfa_enabled: false }); // Hydrate basic user
        }
    }, []);

    const login = (newToken: string, email: string) => {
        setToken(newToken);
        setUser({ email, is_active: true, mfa_enabled: false });
        localStorage.setItem("access_token", newToken);
        localStorage.setItem("user_email", email);
        router.push("/");
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_email");
        router.push("/login");
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
