import { Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

import HomeScreen from "../screens/home/HomeScreen";
import SearchScreen from "../screens/search/SearchScreen";
import UploadScreen from "../screens/upload/UploadScreen";
import InboxScreen from "../screens/inbox/InboxScreen";
import ProfileScreen from "../screens/profile/ProfileScreen";

import { Colors } from "../theme";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: {
          backgroundColor: "#000",
          borderTopColor: "#222",
          height: 60,
        },

        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "#777",

        tabBarIcon: ({ color, size }) => {
          let icon: keyof typeof Ionicons.glyphMap = "home";

          switch (route.name) {
            case "Inicio":
              icon = "home";
              break;

            case "Buscar":
              icon = "search";
              break;

            case "Subir":
              icon = "add-circle";
              break;

            case "Notificaciones":
              icon = "notifications";
              break;

            case "Perfil":
              icon = "person";
              break;
          }

          // Logo personalizado para "Subir"
          if (route.name === "Subir") {
            return (
              <Image
                source={require("../../assets/images/icon.png")}
                style={{
                  width: size + 10,
                  height: size + 10,
                  resizeMode: "contain",
                  opacity: color === "#fff" ? 1 : 0.6,
                }}
              />
            );
          }

          return (
            <Ionicons
              name={icon}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Buscar"
        component={SearchScreen}
      />

      <Tab.Screen
        name="Subir"
        component={UploadScreen}
      />

      <Tab.Screen
        name="Notificaciones"
        component={InboxScreen}
      />

      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}