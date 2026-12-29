import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Keyboard, KeyboardAvoidingView, View, useWindowDimensions } from "react-native";
import { MainNav, TopBar, useRoleGuard } from "@/components/AppChrome";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import { ContentProvider } from "@/components/ContentProvider";
import { APP_BG } from "@/lib/tw";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ContentProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </ContentProvider>
  );
}

/** Keeps the splash screen until we know who is signed in (so workers never see the customer start screen flash). */
function useSplash() {
  const { loading } = useAuth();
  const [fonts, fontError] = useFonts({ Sora_700Bold });
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 4000);
    return () => clearTimeout(t);
  }, []);
  const ready = waited || ((fonts || !!fontError) && !loading);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const subs = [Keyboard.addListener("keyboardDidShow", () => setOpen(true)), Keyboard.addListener("keyboardDidHide", () => setOpen(false))];
    return () => subs.forEach((s) => s.remove());
  }, []);
  return open;
}

function Shell() {
  useSplash();
  useRoleGuard();
  const start = usePathname() === "/"; // the start screen is full-screen: no app bars
  const tablet = useWindowDimensions().width >= 640;
  const typing = useKeyboardOpen();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: APP_BG }}>
      <StatusBar style={start ? "dark" : "light"} />
      {!start && <TopBar />}
      <View style={{ flex: 1, flexDirection: "row" }}>
        {!start && tablet && <MainNav rail />}
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: APP_BG } }} />
        </View>
      </View>
      {!start && !tablet && !typing && <MainNav />}
    </KeyboardAvoidingView>
  );
}
