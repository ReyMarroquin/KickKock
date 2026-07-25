import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import CommentsScreen from "./src/screens/comments/CommentsScreen";
import LoginScreen from "./src/screens/auth/LoginScreen";
import RegisterScreen from "./src/screens/auth/RegisterScreen";
import EditProfileScreen from "./src/screens/profile/EditProfileScreen";
import MainTabs from "./src/navigation/MainTabs";
import ProfileVideosScreen from "./src/screens/video/ProfileVideosScreen";
import PublicProfileScreen from "./src/screens/profile/PublicProfileScreen";

import {
  AuthProvider,
  useAuth,
} from "./src/context/AuthContext";

import {
  Colors,
  Spacing,
} from "./src/theme";

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;

  Comments: {
    videoId: string;
  };

  ProfileVideos: {
    userId: string;
    initialVideoId: string;
  };

  PublicProfile: {
    userId: string;
  };

  EditProfile: undefined;
};

const Stack =
  createNativeStackNavigator<
    RootStackParamList
  >();

function RootNavigator() {
  const {
    firebaseUser,
    loading,
  } = useAuth();

  if (loading) {
    return (
      <View
        style={styles.loadingContainer}
      >
        <Image
          source={require(
            "./assets/images/logo.png"
          )}
          style={styles.loadingLogo}
          resizeMode="contain"
        />

        <ActivityIndicator
          size="small"
          color={Colors.secondary}
          style={styles.loadingIndicator}
        />

        <Text style={styles.loadingText}>
          Cargando KickKock...
        </Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "fade",
      }}
    >
      {firebaseUser ? (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
          />

          <Stack.Screen
            name="Comments"
            component={CommentsScreen}
            options={{
              presentation:
                "transparentModal",

              animation:
                "slide_from_bottom",

              contentStyle: {
                backgroundColor:
                  "transparent",
              },
            }}
          />

          <Stack.Screen
            name="ProfileVideos"
            component={
              ProfileVideosScreen
            }
            options={{
              animation:
                "slide_from_right",
            }}
          />

          <Stack.Screen
            name="PublicProfile"
            component={
              PublicProfileScreen
            }
            options={{
              animation:
                "slide_from_right",
            }}
          />

          <Stack.Screen
            name="EditProfile"
            component={
              EditProfileScreen
            }
            options={{
              animation:
                "slide_from_right",
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />

          <Stack.Screen
            name="Register"
            component={RegisterScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor:
      Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  loadingLogo: {
    width: 190,
    height: 190,
  },

  loadingIndicator: {
    marginTop: 18,
  },

  loadingText: {
    color:
      Colors.textSecondary,
    marginTop: Spacing.sm,
    fontSize: 14,
  },
});