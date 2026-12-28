import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { getToken, clearToken } from "../infrastructure/apiClient";
import { loadMe, type AuthUser, type MeResult } from "../application/loadMe";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  apiError: string | null;
  refresh: () => Promise<void>;
  logout: () => void;
  clearApiError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  apiError: null,
  refresh: async () => {},
  logout: () => {},
  clearApiError: () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  // トークンがなければ確認するものがないので、最初から読み込み完了にしておく
  const [loading, setLoading] = useState(() => getToken() !== null);
  const [apiError, setApiError] = useState<string | null>(null);

  const applyMe = useCallback((result: MeResult) => {
    if (result.kind === "ok") {
      setUser(result.user);
      setApiError(null);
    } else if (result.kind === "unavailable") {
      setApiError("サーバーに接続できません");
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    applyMe(await loadMe());
  }, [applyMe]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setApiError(null);
  }, []);

  const clearApiError = useCallback(() => setApiError(null), []);

  // 起動時の確認。state は通信が終わってから（.then の中で）更新する
  useEffect(() => {
    if (getToken()) loadMe().then(applyMe);
  }, [applyMe]);

  return (
    <AuthContext.Provider value={{ user, loading, apiError, refresh, logout, clearApiError }}>
      {children}
    </AuthContext.Provider>
  );
}
