import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useNavigation,
} from "@react-navigation/native";
import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../../../App";
import { useAuth } from "../../context/AuthContext";
import useSearchUsers from "../../hooks/useSearchUsers";
import { AppUser } from "../../types/user";

import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

type SearchNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "MainTabs"
  >;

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

export default function SearchScreen() {
  const navigation =
    useNavigation<SearchNavigationProp>();

  const { firebaseUser } = useAuth();

  const [searchText, setSearchText] =
    useState("");

  const [inputFocused, setInputFocused] =
    useState(false);

  const {
    users,
    loading,
    error,
  } = useSearchUsers(searchText);

  const cleanSearchText =
    searchText.trim();

  const hasSearch =
    cleanSearchText.length > 0;

  const visibleUsers = useMemo(() => {
    return users.filter(
      (user) =>
        user.uid !== firebaseUser?.uid
    );
  }, [users, firebaseUser?.uid]);

  function openProfile(
    userId: string
  ) {
    Keyboard.dismiss();

    navigation.navigate(
      "PublicProfile",
      {
        userId,
      }
    );
  }

  function clearSearch() {
    setSearchText("");
  }

  function getAvatarSource(
    avatar: string
  ) {
    return (
      avatarImages[
        avatar as keyof typeof avatarImages
      ] ?? avatarImages.avatar1
    );
  }

  function renderUser({
    item,
  }: {
    item: AppUser;
  }) {
    return (
      <TouchableOpacity
        style={styles.userCard}
        activeOpacity={0.72}
        onPress={() => {
          openProfile(item.uid);
        }}
      >
        <Image
          source={getAvatarSource(
            item.avatar
          )}
          style={styles.avatar}
          resizeMode="cover"
        />

        <View
          style={styles.userInformation}
        >
          <Text
            style={styles.username}
            numberOfLines={1}
          >
            @{item.username}
          </Text>

          <Text
            style={styles.bio}
            numberOfLines={2}
          >
            {item.bio ||
              "Sin biografía todavía."}
          </Text>

          <Text style={styles.followers}>
            {item.followersCount ?? 0}{" "}
            {(item.followersCount ?? 0) === 1
              ? "seguidor"
              : "seguidores"}
          </Text>
        </View>

        <View style={styles.openButton}>
          <Ionicons
            name="chevron-forward"
            size={21}
            color={Colors.textSecondary}
          />
        </View>
      </TouchableOpacity>
    );
  }

  function renderContent() {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

          <Text style={styles.statusText}>
            Buscando usuarios...
          </Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={55}
            color={Colors.error}
          />

          <Text style={styles.errorText}>
            No se pudo realizar la búsqueda
          </Text>

          <Text style={styles.errorDetail}>
            {error}
          </Text>
        </View>
      );
    }

    if (!hasSearch) {
      return (
        <View style={styles.centerContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="people-outline"
              size={58}
              color={Colors.textSecondary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            Encuentra personas
          </Text>

          <Text style={styles.statusText}>
            Busca a otros usuarios por su
            nombre para visitar su perfil y
            seguirlos.
          </Text>
        </View>
      );
    }

    if (visibleUsers.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="search-outline"
              size={55}
              color={Colors.textSecondary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            Sin resultados
          </Text>

          <Text style={styles.statusText}>
            No encontramos usuarios que
            coincidan con “{cleanSearchText}”.
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={visibleUsers}
        keyExtractor={(item) =>
          item.uid
        }
        renderItem={renderUser}
        contentContainerStyle={
          styles.resultsList
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.resultsHeader}>
            <Text
              style={styles.resultsTitle}
            >
              Resultados
            </Text>

            <Text
              style={styles.resultsCount}
            >
              {visibleUsers.length}{" "}
              {visibleUsers.length === 1
                ? "usuario"
                : "usuarios"}
            </Text>
          </View>
        }
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Buscar
        </Text>

        <Text style={styles.subtitle}>
          Encuentra nuevas cuentas
        </Text>
      </View>

      <View
        style={[
          styles.searchContainer,
          inputFocused &&
            styles.focusedSearchContainer,
        ]}
      >
        <Ionicons
          name="search"
          size={21}
          color={
            inputFocused
              ? Colors.primary
              : Colors.textSecondary
          }
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Buscar usuarios..."
          placeholderTextColor={
            Colors.textSecondary
          }
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          value={searchText}
          onChangeText={setSearchText}
          onFocus={() => {
            setInputFocused(true);
          }}
          onBlur={() => {
            setInputFocused(false);
          }}
          onSubmitEditing={() => {
            Keyboard.dismiss();
          }}
        />

        {searchText.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            activeOpacity={0.7}
            onPress={clearSearch}
          >
            <Ionicons
              name="close-circle"
              size={22}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 50,
  },

  header: {
    paddingHorizontal: Spacing.lg,
  },

  title: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "800",
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 3,
  },

  searchContainer: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  focusedSearchContainer: {
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },

  searchInput: {
    flex: 1,
    height: "100%",
    color: Colors.text,
    fontSize: 16,
    marginLeft: Spacing.sm,
  },

  clearButton: {
    width: 34,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
  },

  resultsList: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 110,
  },

  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },

  resultsTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
  },

  resultsCount: {
    color: Colors.textSecondary,
    fontSize: 13,
  },

  userCard: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },

  userInformation: {
    flex: 1,
    marginLeft: Spacing.md,
    paddingRight: Spacing.sm,
  },

  username: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
  },

  bio: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 17,
    marginTop: 3,
  },

  followers: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  openButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.surface,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingBottom: 70,
  },

  emptyIcon: {
    width: 92,
    height: 92,
    borderRadius: 46,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.surface,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: Spacing.md,
  },

  statusText: {
    maxWidth: 290,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginTop: Spacing.sm,
  },

  errorText: {
    color: Colors.error,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginTop: Spacing.md,
  },

  errorDetail: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});