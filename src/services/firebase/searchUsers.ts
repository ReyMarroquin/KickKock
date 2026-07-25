import {
  collection,
  endAt,
  getDocs,
  limit,
  orderBy,
  query,
  startAt,
} from "firebase/firestore";

import { db } from "./config";
import { AppUser } from "../../types/user";

const SEARCH_LIMIT = 20;

export async function searchUsers(
  searchText: string
): Promise<AppUser[]> {
  const cleanText = searchText
    .trim()
    .toLowerCase();

  if (!cleanText) {
    return [];
  }

  const usersQuery = query(
    collection(db, "users"),
    orderBy("usernameLower"),
    startAt(cleanText),
    endAt(`${cleanText}\uf8ff`),
    limit(SEARCH_LIMIT)
  );

  const snapshot =
    await getDocs(usersQuery);

  return snapshot.docs.map(
    (userDocument) => {
      const data = userDocument.data();

      return {
        uid:
          data.uid ??
          userDocument.id,

        username:
          data.username ??
          "Usuario",

        usernameLower:
          data.usernameLower ??
          String(
            data.username ?? "Usuario"
          ).toLowerCase(),

        email:
          data.email ?? "",

        bio:
          data.bio ?? "",

        avatar:
          data.avatar ?? "avatar1",

        followersCount:
          data.followersCount ?? 0,

        followingCount:
          data.followingCount ?? 0,

        totalLikes:
          data.totalLikes ?? 0,

        createdAt:
          data.createdAt
            ?.toDate?.() ??
          null,
      };
    }
  );
}