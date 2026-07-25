import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";

import {
  getDownloadURL,
  ref,
} from "firebase/storage";

import * as FileSystem from "expo-file-system/legacy";

import {
  auth,
  db,
  storage,
} from "./config";

import { FirebaseVideo } from "../../types/firebaseVideo";

interface UploadVideoParams {
  uri: string;
  ownerId: string;
  username: string;
  avatar: string;
  description: string;
  mimeType?: string | null;
  fileName?: string | null;
  onProgress?: (progress: number) => void;
}

const FIREBASE_STORAGE_BUCKET =
  "kickkock.firebasestorage.app";

function getFileExtension(
  uri: string,
  selectedFileName?: string | null
): string {
  const source = selectedFileName || uri;
  const cleanSource = source.split("?")[0];

  const extension = cleanSource
    .split(".")
    .pop()
    ?.toLowerCase();

  if (
    !extension ||
    extension.length > 5
  ) {
    return "mp4";
  }

  return extension;
}

function createFileName(extension: string): string {
  const randomPart = Math.random()
    .toString(36)
    .slice(2, 9);

  return `${Date.now()}-${randomPart}.${extension}`;
}

export async function uploadVideo({
  uri,
  ownerId,
  username,
  avatar,
  description,
  mimeType,
  fileName,
  onProgress,
}: UploadVideoParams): Promise<string> {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error(
      "Debes iniciar sesión para publicar un video."
    );
  }

  if (currentUser.uid !== ownerId) {
    throw new Error(
      "El usuario autenticado no coincide con el propietario."
    );
  }

  const fileInfo =
    await FileSystem.getInfoAsync(uri);

  if (!fileInfo.exists) {
    throw new Error(
      "El video seleccionado ya no existe."
    );
  }

  const extension = getFileExtension(
    uri,
    fileName
  );

  const generatedFileName =
    createFileName(extension);

  const storagePath =
    `videos/${ownerId}/${generatedFileName}`;

  const idToken =
    await currentUser.getIdToken();

  const uploadUrl =
    `https://firebasestorage.googleapis.com/v0/b/` +
    `${encodeURIComponent(FIREBASE_STORAGE_BUCKET)}/o` +
    `?uploadType=media` +
    `&name=${encodeURIComponent(storagePath)}`;

  const uploadTask =
    FileSystem.createUploadTask(
      uploadUrl,
      uri,
      {
        httpMethod: "POST",

        uploadType:
          FileSystem.FileSystemUploadType
            .BINARY_CONTENT,

        headers: {
          Authorization: `Firebase ${idToken}`,
          "Content-Type":
            mimeType || "video/mp4",
        },
      },

      ({
        totalBytesSent,
        totalBytesExpectedToSend,
      }) => {
        if (
          totalBytesExpectedToSend <= 0
        ) {
          return;
        }

        const progress =
          totalBytesSent /
          totalBytesExpectedToSend;

        onProgress?.(
          Math.min(
            Math.max(progress, 0),
            1
          )
        );
      }
    );

  const uploadResponse =
    await uploadTask.uploadAsync();

  if (!uploadResponse) {
    throw new Error(
      "Firebase no devolvió respuesta durante la subida."
    );
  }

  if (
    uploadResponse.status < 200 ||
    uploadResponse.status >= 300
  ) {
    throw new Error(
      `Firebase Storage rechazó la subida ` +
      `(${uploadResponse.status}): ` +
      uploadResponse.body
    );
  }

  /*
   * La subida ya se realizó mediante HTTP nativo.
   * Aquí solamente pedimos la URL de descarga.
   */
  const storageReference = ref(
    storage,
    storagePath
  );

  const videoUrl =
    await getDownloadURL(
      storageReference
    );

  const documentReference =
    await addDoc(
      collection(db, "videos"),
      {
        ownerId,
        username,
        avatar,
        description:
          description.trim(),

        videoUrl,
        storagePath,

        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,

        createdAt:
          serverTimestamp(),
      }
    );

  onProgress?.(1);

  return documentReference.id;
}

export function subscribeToVideos(
  callback: (
    videos: FirebaseVideo[]
  ) => void,

  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const videosQuery = query(
    collection(db, "videos"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    videosQuery,

    (snapshot) => {
      const videos: FirebaseVideo[] =
        snapshot.docs.map(
          (videoDocument) => {
            const data =
              videoDocument.data();

            return {
              id: videoDocument.id,

              ownerId:
                data.ownerId,

              username:
                data.username ??
                "Usuario",

              avatar:
                data.avatar ??
                "avatar1",

              description:
                data.description ??
                "",

              videoUrl:
                data.videoUrl ??
                "",

              storagePath:
                data.storagePath ??
                "",

              likesCount:
                data.likesCount ??
                0,

              commentsCount:
                data.commentsCount ??
                0,

              sharesCount:
                data.sharesCount ??
                0,

              createdAt:
                data.createdAt
                  ?.toDate?.() ??
                null,
            };
          }
        );

      callback(videos);
    },

    (error) => {
      console.error(
        "Error escuchando videos:",
        error
      );

      onError?.(error);
    }
  );
}