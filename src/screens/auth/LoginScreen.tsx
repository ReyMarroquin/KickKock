import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import AppLogo from "../../components/common/AppLogo";
import CustomInput from "../../components/common/CustomInput";
import PrimaryButton from "../../components/common/PrimaryButton";

import { login } from "../../services/firebase/auth";
import { Colors, Spacing } from "../../theme";

export default function LoginScreen() {
  const navigation = useNavigation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Completa todos los campos.");
      return;
    }

    try {

      await login(email, password);

    } catch (error: any) {
      switch (error.code) {
        case "auth/invalid-credential":
          Alert.alert(
            "Error",
            "Correo o contraseña incorrectos."
          );
          break;

        case "auth/network-request-failed":
          Alert.alert(
            "Sin conexión",
            "Verifica tu conexión a internet."
          );
          break;

        case "auth/invalid-email":
          Alert.alert(
            "Error",
            "El correo electrónico no es válido."
          );
          break;

        case "auth/too-many-requests":
          Alert.alert(
            "Demasiados intentos",
            "Intenta nuevamente más tarde."
          );
          break;

        default:
          Alert.alert(
            "Error",
            "Ocurrió un error al iniciar sesión."
          );
          console.log(error);
      }
    }
  }


  //borrarrrrrrrrrrrrrrrrrrrrrrrrrr
  async function quickLogin() {
  try {
    await login(
      "admin@kickkock.com",
      "123456"
    );
  } catch (error: any) {
    Alert.alert("Error", error.message ??
        "No se pudo iniciar sesión.");
  }
}

//hasta aca

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <AppLogo />

      <CustomInput
        placeholder="Correo electrónico"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <CustomInput
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <PrimaryButton
        title="Iniciar sesión"
        onPress={handleLogin}
      />

      <TouchableOpacity
        style={styles.devButton}
        onPress={quickLogin}
      >
        
  <Text style={styles.devButtonText}>
    🚀 Entrar como Rey
  </Text>
</TouchableOpacity>




      <TouchableOpacity
        onPress={() =>
        navigation.navigate("Register" as never)
        }
      >
      <Text style={styles.register}>
        ¿No tienes cuenta?{" "}
      <Text style={styles.link}>
        Regístrate
      </Text>
      </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    padding: Spacing.lg,
  },

  register: {
    marginTop: 25,
    color: Colors.text,
    textAlign: "center",
  },

  link: {
    color: Colors.primary,
    fontWeight: "bold",
  },


  devButton: {
  marginTop: 15,
  backgroundColor: "#333",
  paddingVertical: 12,
  borderRadius: 10,
},

devButtonText: {
  color: "#fff",
  textAlign: "center",
  fontWeight: "bold",
},
});