
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import authApi from "../api/auth.api";
import userApi from "../api/user.api";
import {
  clearAccessToken,
  refreshAccessToken,
} from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadProfile = useCallback(async () => {
    const profileData = await userApi.getProfile();

    setUser(profileData.user);
    setSettings(profileData.settings);

    return profileData;
  }, []);

  const login = useCallback(async (credentials) => {
    await authApi.login(credentials);
    return loadProfile();
  }, [loadProfile]);

 
const register = useCallback(async (registrationData) => {
  const registrationResult = await authApi.register(registrationData);
  await loadProfile();

  return registrationResult;
}, [loadProfile]);


  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      setUser(null);
      setSettings(null);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const initializeSession = async () => {
      try {
        await refreshAccessToken();
        const profileData = await userApi.getProfile();

        if (isActive) {
          setUser(profileData.user);
          setSettings(profileData.settings);
        }
      } catch {
        clearAccessToken();

        if (isActive) {
          setUser(null);
          setSettings(null);
        }
      } finally {
        if (isActive) {
          setIsInitializing(false);
        }
      }
    };

    const handleSessionExpired = () => {
      setUser(null);
      setSettings(null);
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    initializeSession();

    return () => {
      isActive = false;
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  const value = useMemo(() => ({
    user,
    settings,
    isAuthenticated: Boolean(user),
    isInitializing,
    login,
    register,
    logout,
    refreshProfile: loadProfile,
  }), [
    user,
    settings,
    isInitializing,
    login,
    register,
    logout,
    loadProfile
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
