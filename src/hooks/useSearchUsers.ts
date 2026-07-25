import {
  useEffect,
  useState,
} from "react";

import { searchUsers } from "../services/firebase/searchUsers";
import { AppUser } from "../types/user";

const SEARCH_DELAY = 400;

export default function useSearchUsers(
  searchText: string
) {
  const [users, setUsers] =
    useState<AppUser[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    const cleanText =
      searchText.trim();

    if (!cleanText) {
      setUsers([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const results =
            await searchUsers(cleanText);

          if (!cancelled) {
            setUsers(results);
          }
        } catch (searchError: any) {
          console.error(
            "Error buscando usuarios:",
            searchError
          );

          if (!cancelled) {
            setUsers([]);

            setError(
              searchError.message ??
                "No se pudo realizar la búsqueda."
            );
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      },
      SEARCH_DELAY
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchText]);

  return {
    users,
    loading,
    error,
  };
}