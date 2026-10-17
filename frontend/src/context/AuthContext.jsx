import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("smart_mzuni_user");

        return savedUser
            ? JSON.parse(savedUser)
            : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("smart_mzuni_token");
    });

    const login = (loginData) => {
        const { token, user } = loginData;

        localStorage.setItem("smart_mzuni_token", token);
        localStorage.setItem(
            "smart_mzuni_user",
            JSON.stringify(user)
        );

        setToken(token);
        setUser(user);
    };

    const logout = () => {
        localStorage.removeItem("smart_mzuni_token");
        localStorage.removeItem("smart_mzuni_user");

        setToken(null);
        setUser(null);
    };

    const isAuthenticated = Boolean(token && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside an AuthProvider"
        );
    }

    return context;
};