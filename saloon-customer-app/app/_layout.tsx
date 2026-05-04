import {
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { Session } from "@supabase/supabase-js";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider, useApp } from "@/context/AppContext";
import { supabase } from "@/lib/supabase";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const AUTH_SEGMENTS = ["auth"];
const ALLOWED_SEGMENTS = ["salon", "booking", "home-services", "chat", "hairstyle-ai"];

function RootLayoutNav({ session }: { session: Session | null; initialized: boolean }) {
  const { isOnboarded } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inAuth = segments[0] === "auth";
    const inTabs = segments[0] === "(tabs)";
    const inOnboarding = segments[0] === "onboarding";

    if (!session && !inAuth) {
      router.replace("/auth/login");
      return;
    }
    if (session && inAuth) {
      if (isOnboarded) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
      return;
    }
    if (session && !isOnboarded && !inOnboarding && !inAuth) {
      router.replace("/onboarding");
      return;
    }
    if (session && isOnboarded && (inOnboarding || (inAuth))) {
      router.replace("/(tabs)");
    }
  }, [session, isOnboarded, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="auth/login" options={{ headerShown: false, animation: "fade" }} />
      <Stack.Screen name="auth/register" options={{ headerShown: false, animation: "fade" }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "fade" }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="salon/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="booking/[salonId]" options={{ headerShown: false, animation: "slide_from_bottom" }} />
      <Stack.Screen name="booking/confirmation" options={{ headerShown: false, animation: "fade" }} />
      <Stack.Screen name="home-services/index" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="home-services/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="home-services/booking" options={{ headerShown: false, animation: "slide_from_bottom" }} />
      <Stack.Screen name="home-services/confirmation" options={{ headerShown: false, animation: "fade" }} />
      <Stack.Screen name="chat/index" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="chat/[id]" options={{ headerShown: false, animation: "slide_from_right" }} />
      <Stack.Screen name="hairstyle-ai" options={{ headerShown: false, animation: "slide_from_bottom" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_300Light,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && initialized) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, initialized]);

  if ((!fontsLoaded && !fontError) || !initialized) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <AppProvider session={session}>
                <RootLayoutNav session={session} initialized={initialized} />
              </AppProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
