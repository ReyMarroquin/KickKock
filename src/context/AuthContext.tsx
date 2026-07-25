import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import {
  auth,
  db,
} from "../services/firebase/config";
import { getUserProfile } from "../services/firebase/users";
import { AppUser } from "../types/user";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: AppUser | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [firebaseUser, setFirebaseUser] =
    useState<User | null>(null);

  const [profile, setProfile] =
    useState<AppUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  async function loadProfile(
    user: User | null
  ) {
    if (!user) {
      setProfile(null);
      return;
    }

    const userProfile =
      await getUserProfile(user.uid);

    setProfile(userProfile);
  }

  async function refreshProfile() {
    await loadProfile(firebaseUser);
  }

  useEffect(() => {
    let unsubscribeProfile:
      (() => void) | undefined;

    const unsubscribeAuth =
      onAuthStateChanged(
        auth,
        (user) => {
          setFirebaseUser(user);

          unsubscribeProfile?.();
          unsubscribeProfile = undefined;

          if (!user) {
            setProfile(null);
            setLoading(false);
            return;
          }

          setLoading(true);

          const userReference = doc(
            db,
            "users",
            user.uid
          );

          unsubscribeProfile = onSnapshot(
            userReference,
            (snapshot) => {
              if (!snapshot.exists()) {
                setProfile(null);
                setLoading(false);
                return;
              }

              const data = snapshot.data();

              setProfile({
                uid:
                  data.uid ??
                  snapshot.id,

                username:
                  data.username ??
                  "Usuario",

                usernameLower:
                  data.usernameLower ??
                  String(
                    data.username ??
                      "Usuario"
                  ).toLowerCase(),

                email:
                  data.email ??
                  user.email ??
                  "",

                bio:
                  data.bio ?? "",

                avatar:
                  data.avatar ??
                  "avatar1",

                followersCount:
                  data.followersCount ??
                  0,

                followingCount:
                  data.followingCount ??
                  0,

                totalLikes:
                  data.totalLikes ??
                  0,

                createdAt:
                  data.createdAt
                    ?.toDate?.() ??
                  null,
              });

              setLoading(false);
            },
            (error) => {
              console.error(
                "Error escuchando perfil:",
                error
              );

              setProfile(null);
              setLoading(false);
            }
          );
        },
        (error) => {
          console.error(
            "Error escuchando autenticación:",
            error
          );

          setFirebaseUser(null);
          setProfile(null);
          setLoading(false);
        }
      );

    return () => {
      unsubscribeAuth();
      unsubscribeProfile?.();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider."
    );
  }

  return context;
}