import * as Linking from "expo-linking";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { AuthScreen } from "../screens/AuthScreen";
import { DashboardScreen } from "../screens/DashboardScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { DestinationSearchScreen } from "../screens/DestinationSearchScreen";
import { InteractiveMapScreen } from "../screens/InteractiveMapScreen";
import { GpsNavigationScreen } from "../screens/GpsNavigationScreen";
import { PhotoAlbumScreen } from "../screens/PhotoAlbumScreen";
import { OfflineMapsScreen } from "../screens/OfflineMapsScreen";
import { BookingScreen } from "../screens/BookingScreen";
import { ItineraryScreen } from "../screens/ItineraryScreen";
import { WeatherScreen } from "../screens/WeatherScreen";
import { CurrencyScreen } from "../screens/CurrencyScreen";
import { BoardingScannerScreen } from "../screens/BoardingScannerScreen";
import { EmergencySosScreen } from "../screens/EmergencySosScreen";
import { JournalScreen } from "../screens/JournalScreen";
import { RemindersScreen } from "../screens/RemindersScreen";
import { DocumentVaultScreen } from "../screens/DocumentVaultScreen";
import { ReviewsScreen } from "../screens/ReviewsScreen";
import { ArFinderScreen } from "../screens/ArFinderScreen";
import { ShareItineraryScreen } from "../screens/ShareItineraryScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabScreens = [
  {
    name: "Dashboard",
    component: DashboardScreen,
    title: "Home",
    icon: "home-variant"
  },
  {
    name: "DestinationSearch",
    component: DestinationSearchScreen,
    title: "Explore",
    icon: "map-search"
  },
  {
    name: "InteractiveMap",
    component: InteractiveMapScreen,
    title: "Map",
    icon: "map-marker-radius"
  },
  {
    name: "Itinerary",
    component: ItineraryScreen,
    title: "Trips",
    icon: "calendar-check"
  },
  {
    name: "Profile",
    component: ProfileScreen,
    title: "Profile",
    icon: "account-circle"
  }
];

const linking = {
  prefixes: [Linking.createURL("/"), "twelfthtravel://"],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Dashboard: "",
          DestinationSearch: "destinations",
          InteractiveMap: "map",
          Itinerary: "itinerary",
          Profile: "profile"
        }
      },
      GpsNavigation: "navigate/:destinationId?",
      Booking: "booking",
      Reviews: "reviews/:destinationId?"
    }
  }
};

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={({ route }) => {
        const tab = tabScreens.find((screen) => screen.name === route.name);

        return {
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "800" },
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "700",
            marginBottom: 4
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 68,
            paddingTop: 6
          },
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons
              name={focused ? tab?.icon : `${tab?.icon}-outline`}
              size={24}
              color={color}
            />
          )
        };
      }}
    >
      {tabScreens.map((screen) => (
        <Tab.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={{ title: screen.title }}
        />
      ))}
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { loading, user } = useAuth();
  const { colors, mode } = useTheme();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const navigationTheme = {
    ...(mode === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary
    }
  };

  return (
    <NavigationContainer linking={linking} theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "800" },
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="GpsNavigation" component={GpsNavigationScreen} options={{ title: "GPS Navigation" }} />
            <Stack.Screen name="PhotoAlbum" component={PhotoAlbumScreen} options={{ title: "Trip Photo Album" }} />
            <Stack.Screen name="OfflineMaps" component={OfflineMapsScreen} options={{ title: "Offline Maps Cache" }} />
            <Stack.Screen name="Booking" component={BookingScreen} options={{ title: "Flight / Hotel Booking" }} />
            <Stack.Screen name="Weather" component={WeatherScreen} options={{ title: "Weather" }} />
            <Stack.Screen name="Currency" component={CurrencyScreen} options={{ title: "Currency Converter" }} />
            <Stack.Screen name="BoardingScanner" component={BoardingScannerScreen} options={{ title: "Boarding Pass Scanner" }} />
            <Stack.Screen name="EmergencySos" component={EmergencySosScreen} options={{ title: "Emergency SOS" }} />
            <Stack.Screen name="Journal" component={JournalScreen} options={{ title: "Travel Journal" }} />
            <Stack.Screen name="Reminders" component={RemindersScreen} options={{ title: "Trip Reminders" }} />
            <Stack.Screen name="DocumentVault" component={DocumentVaultScreen} options={{ title: "Document Vault" }} />
            <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: "Peer Reviews" }} />
            <Stack.Screen name="ArFinder" component={ArFinderScreen} options={{ title: "AR Finder" }} />
            <Stack.Screen name="ShareItinerary" component={ShareItineraryScreen} options={{ title: "Share Itinerary" }} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
