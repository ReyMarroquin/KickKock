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
import { Image } from "react-native";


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
  

//hasta aca

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Image
  source={require(
    "../../../assets/images/logo.png"
  )}
  style={styles.logo}
  resizeMode="contain"
/>

      <Text style={styles.title}>
                Bienvenido
              </Text>

      <Text style={styles.subtitle}>
        Inicia Sesion
      </Text>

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
      >
        
  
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




logo: {
  width: 180,
  height: 180,
  resizeMode: "contain",
  alignSelf: "center",
  marginTop: -100,
  marginBottom: 25,
},

 title: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 1,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: "center",
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
});