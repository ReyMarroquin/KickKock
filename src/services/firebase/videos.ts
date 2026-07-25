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
  createVideoPlayer,
} from "expo-video";

import {
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";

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

interface UploadLocalFileParams {
  uri: string;
  storagePath: string;
  contentType: string;
  idToken: string;
  onProgress?: (progress: number) => void;
}

const FIREBASE_STORAGE_BUCKET =
  "kickkock.firebasestorage.app";

function getFileExtension(
  uri: string,
  selectedFileName?: string | null
): string {
  const source =
    selectedFileName || uri;

  const cleanSource =
    source.split("?")[0];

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

function createFileName(
  extension: string
): string {
  const randomPart = Math.random()
    .toString(36)
    .slice(2, 9);

  return (
    `${Date.now()}-` +
    `${randomPart}.${extension}`
  );
}

async function uploadLocalFile({
  uri,
  storagePath,
  contentType,
  idToken,
  onProgress,
}: UploadLocalFileParams): Promise<string> {
  const fileInfo =
    await FileSystem.getInfoAsync(uri);

  if (!fileInfo.exists) {
    throw new Error(
      "El archivo que se intentó subir ya no existe."
    );
  }

  const uploadUrl =
    `https://firebasestorage.googleapis.com/v0/b/` +
    `${encodeURIComponent(
      FIREBASE_STORAGE_BUCKET
    )}/o` +
    `?uploadType=media` +
    `&name=${encodeURIComponent(
      storagePath
    )}`;

  const uploadTask =
    FileSystem.createUploadTask(
      uploadUrl,
      uri,
      {
        httpMethod: "POST",

        uploadType:
          FileSystem
            .FileSystemUploadType
            .BINARY_CONTENT,

        headers: {
          Authorization:
            `Firebase ${idToken}`,

          "Content-Type":
            contentType,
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

  const response =
    await uploadTask.uploadAsync();

  if (!response) {
    throw new Error(
      "Firebase no devolvió respuesta durante la subida."
    );
  }

  if (
    response.status < 200 ||
    response.status >= 300
  ) {
    throw new Error(
      `Firebase Storage rechazó la subida ` +
      `(${response.status}): ` +
      response.body
    );
  }

  const storageReference = ref(
    storage,
    storagePath
  );

  return getDownloadURL(
    storageReference
  );
}


async function generateVideoThumbnail(
  videoUri: string
): Promise<string> {
  /*
   * ImagePicker entrega una URI codificada.
   * expo-video en Android puede volver a codificarla,
   * así que la decodificamos antes de crear el player.
   */
  const decodedVideoUri =
    decodeURIComponent(videoUri);

  const temporaryPlayer =
    createVideoPlayer(decodedVideoUri);

  try {
    const thumbnails =
      await temporaryPlayer
        .generateThumbnailsAsync(
          1,
          {
            maxWidth: 360,
            maxHeight: 640,
          }
        );

    const thumbnail =
      thumbnails[0];

    if (!thumbnail) {
      throw new Error(
        "No se pudo generar la miniatura."
      );
    }

    const manipulationContext =
      ImageManipulator.manipulate(
        thumbnail
      );

    const renderedImage =
      await manipulationContext
        .renderAsync();

    const savedImage =
      await renderedImage.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.7,
      });

    return savedImage.uri;
  } finally {
    temporaryPlayer.release();
  }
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
  const currentUser =
    auth.currentUser;

  if (!currentUser) {
    throw new Error(
      "Debes iniciar sesión para publicar un video."
    );
  }

  if (
    currentUser.uid !== ownerId
  ) {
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

  const videoExtension =
    getFileExtension(
      uri,
      fileName
    );

  const videoFileName =
    createFileName(
      videoExtension
    );

  const thumbnailFileName =
    createFileName("jpg");

  const storagePath =
    `videos/${ownerId}/` +
    videoFileName;

  const thumbnailStoragePath =
    `thumbnails/${ownerId}/` +
    thumbnailFileName;

  const idToken =
    await currentUser.getIdToken();

  let thumbnailUri: string | null =
    null;

  try {
    /*
     * Primero genera la miniatura usando
     * el video local seleccionado.
     */
    thumbnailUri =
      await generateVideoThumbnail(
        uri
      );

    /*
     * El video representa el 90% del progreso.
     */
    const videoUrl =
      await uploadLocalFile({
        uri,
        storagePath,
        contentType:
          mimeType ||
          "video/mp4",
        idToken,

        onProgress: (
          videoProgress
        ) => {
          onProgress?.(
            videoProgress * 0.9
          );
        },
      });

    /*
     * La miniatura representa el último 10%.
     */
    const thumbnailUrl =
      await uploadLocalFile({
        uri: thumbnailUri,
        storagePath:
          thumbnailStoragePath,
        contentType:
          "image/jpeg",
        idToken,

        onProgress: (
          thumbnailProgress
        ) => {
          onProgress?.(
            0.9 +
              thumbnailProgress *
                0.1
          );
        },
      });

    const documentReference =
      await addDoc(
        collection(
          db,
          "videos"
        ),
        {
          ownerId,
          username,
          avatar,

          description:
            description.trim(),

          videoUrl,
          storagePath,

          thumbnailUrl,
          thumbnailStoragePath,

          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,

          createdAt:
            serverTimestamp(),
        }
      );

    onProgress?.(1);

    return documentReference.id;
  } finally {
  if (thumbnailUri) {
    try {
      await FileSystem.deleteAsync(
        thumbnailUri,
        {
          idempotent: true,
        }
      );
    } catch (error) {
      console.warn(
        "No se pudo borrar la miniatura temporal:",
        error
      );
    }
  }
}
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
    orderBy(
      "createdAt",
      "desc"
    )
  );

  return onSnapshot(
    videosQuery,

    (snapshot) => {
      const videos:
        FirebaseVideo[] =
        snapshot.docs.map(
          (videoDocument) => {
            const data =
              videoDocument.data();

            return {
              id:
                videoDocument.id,

              ownerId:
                data.ownerId ?? "",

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

              thumbnailUrl:
                data.thumbnailUrl ??
                "",

              thumbnailStoragePath:
                data
                  .thumbnailStoragePath ??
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