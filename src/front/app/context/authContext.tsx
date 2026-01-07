"use client";
import { AuthUserDto } from "@/app/schemas/model";
import { deleteCookie, getCookie, setCookie } from "cookies-next";
import { createContext, useContext, useEffect, useState } from "react";

interface AuthContextProps {
  user: AuthUserDto | undefined;
  setUser: (e: AuthUserDto | undefined) => void;
  setToken: (e: string) => void;
  getUser: () => Promise<AuthUserDto | undefined>;
  permissions: string[];
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextProps>({
  user: undefined,
  setUser: () => {},
  getUser: () => Promise.resolve(undefined),
  setToken: () => {},
  permissions: [],
  hasPermission: () => false,
  hasAnyPermission: () => false,
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUserDto | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cookieUser = getCookie("user");
    if (cookieUser) {
      try {
        const parsedUser = JSON.parse(cookieUser as string) as AuthUserDto;
        setUser(parsedUser);
      } catch {
        console.error("Erro ao analisar cookie do usuário");
      }
    }
    setLoading(false);
  }, []);

  function updateUser(next: AuthUserDto | undefined) {
    setUser(next);
    if (next === undefined) {
      deleteCookie("user");
      return;
    }
    setCookie("user", JSON.stringify(next), {
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24),
    });
  }

  function updateToken(token: string) {
    if (!token || typeof token !== "string" || !token.includes(".")) {
      deleteCookie("token");
      return;
    }
    setCookie("token", token, {
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24),
      sameSite: "lax",
      path: "/",
    });
  }

  const getUser = async () => {
    const cookieUser = getCookie("user");
    if (!cookieUser) return undefined;
    try {
      return JSON.parse(cookieUser as string) as AuthUserDto;
    } catch {
      return undefined;
    }
  };

  const permissions = user?.permissions || [];

  const hasPermission = (permission: string) => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (requiredPermissions: string[]) => {
    return requiredPermissions.some(permission => permissions.includes(permission));
  };

  return (
    <AuthContext.Provider value={{ 
      getUser, 
      user, 
      setUser: updateUser, 
      setToken: updateToken,
      permissions,
      hasPermission,
      hasAnyPermission,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);