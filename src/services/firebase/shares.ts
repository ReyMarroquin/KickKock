import {
  doc,
  runTransaction,
} from "firebase/firestore";

import { db } from "./config";

export async function incrementVideoShares(
  videoId: string
): Promise<number> {
  const videoReference = doc(
    db,
    "videos",
    videoId
  );

  return runTransaction(
    db,
    async (transaction) => {
      const videoSnapshot =
        await transaction.get(
          videoReference
        );

      if (!videoSnapshot.exists()) {
        throw new Error(
          "El video ya no existe."
        );
      }

      const currentSharesCount =
        Number(
          videoSnapshot.data()
            .sharesCount ?? 0
        );

      const nextSharesCount =
        currentSharesCount + 1;

      transaction.update(
        videoReference,
        {
          sharesCount:
            nextSharesCount,
        }
      );

      return nextSharesCount;
    }
  );
}