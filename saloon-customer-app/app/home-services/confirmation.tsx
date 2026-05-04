import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function HomeServiceConfirmationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();

  const scale = useSharedValue(0);
  const checkScale = useSharedValue(0);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);
  const ring1Opacity = useSharedValue(0.6);
  const ring2Opacity = useSharedValue(0.4);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 150 });
    checkScale.value = withDelay(300, withSpring(1, { damping: 10, stiffness: 180 }));
    ring1.value = withDelay(400, withRepeat(
      withSequence(withTiming(1.6, { duration: 900 }), withTiming(1, { duration: 0 })),
      -1, false
    ));
    ring1Opacity.value = withDelay(400, withRepeat(
      withSequence(withTiming(0, { duration: 900 }), withTiming(0.6, { duration: 0 })),
      -1, false
    ));
    ring2.value = withDelay(600, withRepeat(
      withSequence(withTiming(1.8, { duration: 1100 }), withTiming(1, { duration: 0 })),
      -1, false
    ));
    ring2Opacity.value = withDelay(600, withRepeat(
      withSequence(withTiming(0, { duration: 1100 }), withTiming(0.4, { duration: 0 })),
      -1, false
    ));
  }, []);

  const circleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: checkScale.value }] }));
  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1.value }],
    opacity: ring1Opacity.value,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2.value }],
    opacity: ring2Opacity.value,
  }));

  const s = StyleSheet.create({
    container: {
      flex: 1, backgroundColor: colors.gray50,
      alignItems: "center", paddingHorizontal: 24,
    },
    scrollContent: { alignItems: "center", paddingTop: 40 },
    ringWrapper: {
      width: 160, height: 160, alignItems: "center", justifyContent: "center",
      marginBottom: 24,
    },
    ring: {
      position: "absolute",
      width: 110, height: 110, borderRadius: 55,
      borderWidth: 2, borderColor: colors.success,
    },
    circle: {
      width: 110, height: 110, borderRadius: 55,
      backgroundColor: colors.successLight,
      alignItems: "center", justifyContent: "center",
    },
    heading: {
      fontSize: 24, fontFamily: "Poppins_700Bold",
      color: colors.gray800, textAlign: "center", marginBottom: 6,
    },
    subtitle: {
      fontSize: 14, fontFamily: "Poppins_400Regular",
      color: colors.gray600, textAlign: "center", marginBottom: 28, lineHeight: 22,
    },
    card: {
      width: "100%", backgroundColor: colors.background,
      borderRadius: 20, padding: 20,
      borderWidth: 1, borderColor: colors.gray100,
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
      gap: 14, marginBottom: 24,
    },
    codeRow: {
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
      backgroundColor: colors.primaryLight, borderRadius: 12, padding: 14,
    },
    code: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.primary, letterSpacing: 3 },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    label: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    value: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray800, maxWidth: "58%", textAlign: "right" },
    divider: { height: 1, backgroundColor: colors.gray100 },
    infoBanner: {
      flexDirection: "row", alignItems: "flex-start", gap: 8,
      backgroundColor: colors.successLight, borderRadius: 12, padding: 14, marginBottom: 20, width: "100%",
    },
    infoBannerText: { flex: 1, fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray800, lineHeight: 18 },
    chatBtn: {
      width: "100%", height: 50, borderRadius: 24,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
      backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.primary,
      marginBottom: 12,
    },
    chatBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.primary },
    primaryBtn: {
      width: "100%", backgroundColor: colors.primary, borderRadius: 24,
      height: 50, alignItems: "center", justifyContent: "center", marginBottom: 12,
    },
    primaryBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    secondaryBtn: {
      width: "100%", borderWidth: 1.5, borderColor: colors.gray200,
      borderRadius: 24, height: 50, alignItems: "center", justifyContent: "center",
    },
    secondaryBtnText: { fontSize: 15, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    bottomPad: { height: Platform.OS === "web" ? 34 : insets.bottom + 20 },
  });

  return (
    <View style={[s.container, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        style={{ width: "100%" }}
      >
        <View style={s.ringWrapper}>
          <Animated.View style={[s.ring, ring2Style]} />
          <Animated.View style={[s.ring, ring1Style]} />
          <Animated.View style={[s.circle, circleStyle]}>
            <Animated.View style={checkStyle}>
              <Ionicons name="checkmark-circle" size={72} color={colors.success} />
            </Animated.View>
          </Animated.View>
        </View>

        <Animated.Text style={s.heading} entering={FadeIn.delay(200)}>
          Booking Confirmed! 🎉
        </Animated.Text>
        <Animated.Text style={s.subtitle} entering={FadeIn.delay(350)}>
          Your home service has been booked.{"\n"}The provider will contact you before arrival.
        </Animated.Text>

        <Animated.View style={s.card} entering={FadeInDown.delay(400).springify()}>
          <View style={s.codeRow}>
            <Ionicons name="home-outline" size={22} color={colors.primary} />
            <Text style={s.code}>{params.bookingCode}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Provider</Text>
            <Text style={s.value}>{params.providerName}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Service Type</Text>
            <Text style={s.value}>{params.category}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Services</Text>
            <Text style={s.value}>{params.services}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Date</Text>
            <Text style={s.value}>{params.date}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Time</Text>
            <Text style={s.value}>{params.time}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.label}>Address</Text>
            <Text style={s.value}>{params.address}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={[s.label, { fontFamily: "Poppins_600SemiBold", color: colors.gray800 }]}>Total Paid</Text>
            <Text style={[s.value, { fontFamily: "Poppins_700Bold", color: colors.primary, fontSize: 17 }]}>
              ₹{params.price}
            </Text>
          </View>
        </Animated.View>

        <Animated.View style={[s.infoBanner, { width: "100%" }]} entering={FadeInDown.delay(500)}>
          <Ionicons name="information-circle-outline" size={18} color={colors.success} />
          <Text style={s.infoBannerText}>
            The provider will call you 30 minutes before arriving. Keep your phone reachable.
          </Text>
        </Animated.View>

        <Animated.View style={{ width: "100%" }} entering={FadeInDown.delay(580)}>
          <TouchableOpacity
            style={s.chatBtn}
            onPress={() =>
              router.push({
                pathname: "/chat/[id]" as any,
                params: { id: params.providerId, name: params.providerName, type: "provider" },
              })
            }
            activeOpacity={0.85}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.primary} />
            <Text style={s.chatBtnText}>Chat with Provider</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={{ width: "100%" }} entering={FadeInDown.delay(640)}>
          <TouchableOpacity
            style={s.primaryBtn}
            onPress={() => router.replace("/(tabs)/services")}
            activeOpacity={0.85}
          >
            <Text style={s.primaryBtnText}>Browse More Services</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.secondaryBtn}
            onPress={() => router.replace("/(tabs)")}
            activeOpacity={0.85}
          >
            <Text style={s.secondaryBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </Animated.View>
        <View style={s.bottomPad} />
      </Animated.ScrollView>
    </View>
  );
}
