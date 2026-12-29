import { Sora_700Bold } from "@expo-google-fonts/sora/700Bold";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Keyboard, KeyboardAvoidingView, View, useWindowDimensions } from "react-native";
import { MainNav, TopBar, useRoleGuard } from "@/components/AppChrome";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import { ContentProvider } from "@/components/ContentProvider";
import { LogoLoader } from "@/components/ui";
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

/** False until we know who is signed in (so workers never see the customer start screen flash). */
function useAppReady() {
  const { loading } = useAuth();
  const [fonts, fontError] = useFonts({ Sora_700Bold });
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 4000);
    return () => clearTimeout(t);
  }, []);
  return waited || ((fonts || !!fontError) && !loading);
}

/** Opening the app: the logo builds itself up on white (same as the splash screen), then fades into the first screen. */
function FrontLoader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const opacity = useRef(new Animated.Value(1)).current;
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 1300); // long enough to see the logo complete once
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!ready || !shown) return;
    void SplashScreen.hideAsync();
    Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(onDone);
  }, [ready, shown, opacity, onDone]);
  return (
    <Animated.View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 100, elevation: 100, alignItems: "center", justifyContent: "center", backgroundColor: "#ffffff", opacity }}>
      <LogoLoader width={190} onReady={() => void SplashScreen.hideAsync()} />
    </Animated.View>
  );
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
  const ready = useAppReady();
  const [opening, setOpening] = useState(true);
  const opened = useCallback(() => setOpening(false), []);
  useRoleGuard();
  const start = usePathname() === "/"; // the start screen is full-screen: no app bars
  const tablet = useWindowDimensions().width >= 640;
  const typing = useKeyboardOpen();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: APP_BG }}>
      <StatusBar style={opening || start ? "dark" : "light"} />
      {!start && <TopBar />}
      <View style={{ flex: 1, flexDirection: "row" }}>
        {!start && tablet && <MainNav rail />}
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: APP_BG } }} />
        </View>
      </View>
      {!start && !tablet && !typing && <MainNav />}
      {opening && <FrontLoader ready={ready} onDone={opened} />}
    </KeyboardAvoidingView>
  );
}
