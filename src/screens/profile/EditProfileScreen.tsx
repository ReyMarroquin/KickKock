import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { useAuth } from "../../context/AuthContext";
import { updateUserProfile } from "../../services/firebase/users";

import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

const avatarImages = {
  avatar1: require(
    "../../../assets/images/avatar1.png"
  ),
  avatar2: require(
    "../../../assets/images/avatar2.png"
  ),
  avatar3: require(
    "../../../assets/images/avatar3.png"
  ),
  avatar4: require(
    "../../../assets/images/avatar4.png"
  ),
  avatar5: require(
    "../../../assets/images/avatar5.png"
  ),
};

type AvatarName =
  keyof typeof avatarImages;

export default function EditProfileScreen() {
  const navigation = useNavigation();

  const {
    firebaseUser,
    profile,
  } = useAuth();

  const [username, setUsername] =
    useState("");

  const [bio, setBio] =
    useState("");

  const [selectedAvatar, setSelectedAvatar] =
    useState<AvatarName>("avatar1");

  const [saving, setSaving] =
    useState(false);

  useEffect(() => {
    if (!profile) {
      return;
    }

    setUsername(profile.username);
    setBio(profile.bio ?? "");

    const avatarName =
      profile.avatar as AvatarName;

    setSelectedAvatar(
      avatarImages[avatarName]
        ? avatarName
        : "avatar1"
    );
  }, [profile]);

  async function saveChanges() {
    if (!firebaseUser) {
      Alert.alert(
        "Error",
        "No se encontró tu sesión."
      );
      return;
    }

    if (saving) {
      return;
    }

    try {
      setSaving(true);

      await updateUserProfile({
        uid: firebaseUser.uid,
        username,
        bio,
        avatar: selectedAvatar,
      });

      Alert.alert(
        "Perfil actualizado",
        "Tus cambios se guardaron correctamente.",
        [
          {
            text: "Aceptar",
            onPress: () =>
              navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error(
        "Error actualizando perfil:",
        error
      );

      Alert.alert(
        "No se pudo actualizar",
        error.message ??
          "Ocurrió un error inesperado."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!firebaseUser || !profile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          No se encontró el perfil.
        </Text>
      </View>
    );
  }

  return (
  <KeyboardAvoidingView
    style={styles.container}
    behavior={
      Platform.OS === "ios"
        ? "padding"
        : "height"
    }
  >
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            navigation.goBack()
          }
        >
          <Ionicons
            name="arrow-back"
            size={27}
            color={Colors.text}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Editar perfil
        </Text>

        <View style={styles.headerSpace} />
      </View>

      <Text style={styles.sectionTitle}>
        Foto de perfil
      </Text>

      <Image
        source={avatarImages[selectedAvatar]}
        style={styles.mainAvatar}
        resizeMode="cover"
        />

      <View style={styles.avatarOptions}>
        {(
          Object.keys(
            avatarImages
          ) as AvatarName[]
        ).map((avatarName) => (
          <TouchableOpacity
            key={avatarName}
            style={[
              styles.avatarOption,
              selectedAvatar ===
                avatarName &&
                styles.selectedAvatarOption,
            ]}
            onPress={() =>
              setSelectedAvatar(
                avatarName
              )
            }
          >
            <Image
              source={
                avatarImages[avatarName]
              }
              style={styles.optionImage}
            />
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>
        Nombre de usuario
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre de usuario"
        placeholderTextColor={
          Colors.textSecondary
        }
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={30}
        editable={!saving}
        value={username}
        onChangeText={setUsername}
      />

      <Text style={styles.counter}>
        {username.length}/30
      </Text>

      <Text style={styles.label}>
        Biografía
      </Text>

      <TextInput
  style={[
    styles.input,
    styles.bioInput,
  ]}
  placeholder="Cuéntanos algo sobre ti..."
  placeholderTextColor={
    Colors.textSecondary
  }
  multiline
  maxLength={150}
  editable={!saving}
  value={bio}
  onChangeText={setBio}
  returnKeyType="done"
  blurOnSubmit
/>

      <Text style={styles.counter}>
        {bio.length}/150
      </Text>

      <TouchableOpacity
        style={[
          styles.saveButton,
          saving &&
            styles.disabledButton,
        ]}
        disabled={saving}
        onPress={saveChanges}
      >
        {saving ? (
          <ActivityIndicator
            color="#fff"
          />
        ) : (
          <Text style={styles.saveText}>
            Guardar cambios
          </Text>
        )}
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
    paddingTop: 42,
    paddingBottom: 45,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
  },

  backButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
  },

  headerSpace: {
    width: 42,
  },

  title: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "700",
  },

  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginTop: Spacing.lg,
  },

  mainAvatar: {
    width: 135,
    height: 135,
    borderRadius: 68,
    alignSelf: "center",
    marginTop: Spacing.md,
    borderColor: Colors.primary,
  },

  avatarOptions: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Spacing.md,
    
  },

  avatarOption: {
  width: 68,
  height: 68,
  borderRadius: 34,
  justifyContent: "center",
  alignItems: "center",
  overflow: "hidden",
  marginHorizontal: 3,
},

selectedAvatarOption: {
  opacity: 0.72,
},

optionImage: {
  width: 68,
  height: 68,
  resizeMode: "cover",
},


///////////////

  label: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },

  input: {
    minHeight: 48,
    backgroundColor: Colors.surface,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    fontSize: 15,
  },

  bioInput: {
    minHeight: 115,
    paddingTop: Spacing.md,
    textAlignVertical: "top",
  },

  counter: {
    color: Colors.textSecondary,
    textAlign: "right",
    fontSize: 12,
    marginHorizontal: Spacing.lg,
    marginTop: 4,
  },

  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    paddingVertical: 15,
  },

  disabledButton: {
    opacity: 0.55,
  },

  saveText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },

  errorText: {
    color: Colors.error,
  },
});