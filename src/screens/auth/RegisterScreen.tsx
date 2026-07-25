import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Image } from "react-native";
import CustomInput from "../../components/common/CustomInput";
import PrimaryButton from "../../components/common/PrimaryButton";

import { register } from "../../services/firebase/auth";
import { Colors, Spacing } from "../../theme";

export default function RegisterScreen() {
  const navigation = useNavigation();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (
      !cleanUsername ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert(
        "Campos incompletos",
        "Completa todos los campos."
      );
      return;
    }

    if (cleanUsername.length < 3) {
      Alert.alert(
        "Nombre inválido",
        "El nombre de usuario debe tener al menos 3 caracteres."
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Contraseña débil",
        "La contraseña debe tener al menos 6 caracteres."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Contraseñas diferentes",
        "Las contraseñas no coinciden."
      );
      return;
    }

    try {
      setLoading(true);

      await register(
        cleanUsername,
        cleanEmail,
        password
      );

    } catch (error: any) {
      console.error("Error de registro:", error);

      switch (error.code) {
        case "auth/email-already-in-use":
          Alert.alert(
            "Correo registrado",
            "Ya existe una cuenta con este correo."
          );
          break;

        case "auth/invalid-email":
          Alert.alert(
            "Correo inválido",
            "Escribe un correo electrónico válido."
          );
          break;

        case "auth/weak-password":
          Alert.alert(
            "Contraseña débil",
            "Usa una contraseña de al menos 6 caracteres."
          );
          break;

        case "permission-denied":
        case "firestore/permission-denied":
          Alert.alert(
            "Error de permisos",
            "Firebase no permitió crear el perfil."
          );
          break;

        case "auth/network-request-failed":
          Alert.alert(
            "Sin conexión",
            "Revisa tu conexión a internet."
          );
          break;

        default:
          Alert.alert(
            "No se pudo crear la cuenta",
            error.message ??
              "Ocurrió un error inesperado."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios" ? "padding" : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Image
  source={require(
    "../../../assets/images/logo.png"
  )}
  style={styles.logo}
  resizeMode="contain"
/>

        <Text style={styles.title}>
          Crear una cuenta
        </Text>

        <Text style={styles.subtitle}>
          Únete a Kick Kock
        </Text>

        <CustomInput
          placeholder="Nombre de usuario"
          autoCapitalize="words"
          value={username}
          onChangeText={setUsername}
        />

        <CustomInput
          placeholder="Correo electrónico"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        <CustomInput
          placeholder="Contraseña"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <CustomInput
          placeholder="Confirmar contraseña"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <PrimaryButton
          title={
            loading
              ? "Creando cuenta..."
              : "Registrarme"
          }
          onPress={handleRegister}
          disabled={loading}
        />

        <TouchableOpacity
          disabled={loading}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.loginText}>
            ¿Ya tienes una cuenta?{" "}
            <Text style={styles.link}>
              Inicia sesión
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.lg,
    paddingVertical: 50,
  },

  title: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },

  loginText: {
    color: Colors.text,
    textAlign: "center",
    marginTop: Spacing.lg,
  },

  link: {
    color: Colors.primary,
    fontWeight: "700",
  },

  logo: {
  width: 180,
  height: 180,
  resizeMode: "contain",
  alignSelf: "center",
  marginTop: -50,
  marginBottom: 15,
},
});