import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { AuthState, User, RegisterFormData, LoginFormData } from "../types";
import { authService } from "../services/index";

interface AuthContextType extends AuthState {
  login: (data: LoginFormData) => Promise<void>;
  register: (data: RegisterFormData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: localStorage.getItem("accessToken"),
    isAuthenticated: false,
    isLoading: true,
  });

  const initAuth = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) { setState(p => ({ ...p, isLoading: false })); return; }
    try {
      const response = await authService.getMe();
      const user = response.data?.user as User;
      setState({ user, accessToken: token, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem("accessToken");
      setState({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  useEffect(() => { initAuth(); }, [initAuth]);

  const login = async (data: LoginFormData) => {
    const response = await authService.login(data);
    const { user, accessToken } = response.data!;
    localStorage.setItem("accessToken", accessToken);
    setState({ user, accessToken, isAuthenticated: true, isLoading: false });
  };

  const register = async (data: RegisterFormData) => {
    const response = await authService.register(data);
    const { user, accessToken } = response.data!;
    localStorage.setItem("accessToken", accessToken);
    setState({ user, accessToken, isAuthenticated: true, isLoading: false });
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem("accessToken");
    setState({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
  };

  const updateUser = (user: User) => setState(p => ({ ...p, user }));

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};