import { initializeApp } from "firebase/app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCkmi1MU1j-vKpF6fE-1-2U2wHM04ZanTk",
  authDomain: "kickkock.firebaseapp.com",
  projectId: "kickkock",
  storageBucket: "kickkock.firebasestorage.app",
  messagingSenderId: "940225801795",
  appId: "1:940225801795:web:4a0d69d37c146150aaeef6",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(
    AsyncStorage
  ),
});

export default app;