import { login, register, getMe, getme, logout } from "../services/auth.api.js";
import { useContext } from "react";
import { AuthContext } from "../auth.context.jsx";

export function useAuth() {
    const context = useContext(AuthContext);
    const { user, setUser, loading, setLoading } = context || {};
    
    async function handleRegister({ email, password, username }) {
        if (setLoading) setLoading(true);
        try {
            const data = await register({ email, password, username });
            if (setUser) setUser(data.user);
            return data;
        } finally {
            if (setLoading) setLoading(false);
        }
    }

    async function handleLogin({ email, password }) {
        if (setLoading) setLoading(true);
        try {
            const data = await login({ email, password });
            if (setUser) setUser(data.user);
            return data;
        } finally {
            if (setLoading) setLoading(false);
        }
    }

    async function handleGetMe() {
        if (setLoading) setLoading(true);
        try {
            const fetchFn = getMe || getme;
            const data = await fetchFn();
            if (setUser) setUser(data.user);
            return data;
        } finally {
            if (setLoading) setLoading(false);
        }
    }

    async function handleLogout() {
        if (setLoading) setLoading(true);
        try {
            await logout();
            if (setUser) setUser(null);
        } finally {
            if (setLoading) setLoading(false);
        }
    }

    return { user, loading, handleRegister, handleLogin, handleGetMe, handleLogout };
}
