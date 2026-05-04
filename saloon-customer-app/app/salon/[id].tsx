import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StarRating } from "@/components/StarRating";
import { StatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/context/AppContext";
import { SALONS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";
import { useSalon } from "@/hooks/useSalons";
import { useTranslation } from "@/hooks/useTranslation";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MOCK_REVIEWS = [
  { id: "r1", author: "Priya M.", rating: 5, date: "2 days ago", text: "Amazing experience! The stylist really understood what I wanted. Will definitely come back." },
  { id: "r2", author: "Arjun K.", rating: 4, date: "1 week ago", text: "Great place, clean and comfortable. Staff was very professional. Loved the head massage." },
  { id: "r3", author: "Sneha P.", rating: 5, date: "2 weeks ago", text: "Best salon in the area. The bridal package was worth every rupee!" },
];

export default function SalonDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { favorites, toggleFavorite } = useApp();
  const { t } = useTranslation();

  const mockSalon = SALONS.find((s) => s.id === id);
  const { data: remoteSalon, isLoading } = useSalon(mockSalon ? "" : id);
  const salon = mockSalon ?? remoteSalon;
  const [activeTab, setActiveTab] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);

  if (!salon && isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!salon) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Salon not found</Text>
      </View>
    );
  }

  const isFavorite = favorites.includes(salon.id);
  const DETAIL_TABS = [t("services"), t("reviews"), t("about")];

  function handleFavorite() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(salon.id);
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    imageContainer: { position: "relative", height: 240 },
    heroImage: { width: SCREEN_WIDTH, height: 240, resizeMode: "cover" },
    imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.1)" },
    topBtns: {
      position: "absolute",
      top: (Platform.OS === "web" ? 67 : insets.top) + 8,
      left: 0, right: 0,
      flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16,
    },
    circleBtn: {
      width: 38, height: 38, borderRadius: 19,
      backgroundColor: "rgba(0,0,0,0.4)", alignItems: "center", justifyContent: "center",
    },
    imageDots: {
      position: "absolute", bottom: 10, left: 0, right: 0,
      flexDirection: "row", justifyContent: "center", gap: 5,
    },
    imageDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.5)" },
    imageDotActive: { backgroundColor: "#fff", width: 14 },
    infoSection: {
      paddingHorizontal: 16, paddingVertical: 16,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    salonName: { fontSize: 22, fontFamily: "Poppins_700Bold", color: colors.gray800, marginBottom: 6 },
    metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 6 },
    metaText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.gray400 },
    actionsRow: {
      flexDirection: "row", justifyContent: "space-between",
      paddingHorizontal: 16, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    actionBtn: { alignItems: "center", gap: 6, flex: 1 },
    actionBtnIcon: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: colors.gray50, alignItems: "center", justifyContent: "center",
    },
    actionBtnText: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray800 },
    tabBar: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.gray100 },
    tab: {
      flex: 1, paddingVertical: 12, alignItems: "center",
      borderBottomWidth: 2, borderBottomColor: "transparent",
    },
    tabActive: { borderBottomColor: colors.primary },
    tabText: { fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray400 },
    tabTextActive: { color: colors.primary, fontFamily: "Poppins_600SemiBold" },
    tabContent: { padding: 16 },
    serviceCard: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    serviceInfo: { flex: 1, marginRight: 12 },
    serviceName: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.gray800, marginBottom: 3 },
    serviceDesc: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 3 },
    serviceDuration: { flexDirection: "row", alignItems: "center", gap: 4 },
    serviceDurationText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    serviceRight: { alignItems: "flex-end", gap: 8 },
    servicePrice: { fontSize: 15, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    addBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6 },
    addBtnText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: "#fff" },
    reviewCard: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.gray100 },
    reviewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
    reviewAuthor: { fontSize: 14, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    reviewDate: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    reviewText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 20 },
    aboutText: { fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 22, marginBottom: 16 },
    amenityRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    amenityChip: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.gray50, borderRadius: 20,
      paddingHorizontal: 12, paddingVertical: 7,
      borderWidth: 1, borderColor: colors.gray200,
    },
    amenityText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    bookingBar: {
      position: "absolute", bottom: 0, left: 0, right: 0,
      backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.gray100,
      paddingHorizontal: 16, paddingTop: 12,
      paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 12,
    },
    bookBtn: {
      backgroundColor: colors.primary, borderRadius: 24,
      height: 50, alignItems: "center", justifyContent: "center",
    },
    bookBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    bottomPad: { height: Platform.OS === "web" ? 130 : insets.bottom + 90 },
    stylistCard: { alignItems: "center", gap: 8, marginRight: 16 },
    stylistAvatar: {
      width: 64, height: 64, borderRadius: 32,
      backgroundColor: colors.gray100, alignItems: "center", justifyContent: "center",
    },
    stylistInitial: { fontSize: 22, fontFamily: "Poppins_700Bold", color: colors.primary },
    stylistName: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.gray800, textAlign: "center" },
    stylistRole: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600, textAlign: "center" },
  });

  const AMENITY_ICONS: Record<string, string> = {
    WiFi: "wifi-outline", AC: "snow-outline", Parking: "car-outline", Valet: "key-outline",
  };

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.imageContainer}>
          {(salon.images?.length ?? 0) > 0 ? (
            <FlatList
              data={salon.images}
              keyExtractor={(_, i) => String(i)}
              horizontal pagingEnabled showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                setImageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH));
              }}
              renderItem={({ item }) => <Image source={item} style={s.heroImage} />}
            />
          ) : (
            <Image
              source={salon.coverImage ?? (salon.coverImageUrl ? { uri: salon.coverImageUrl } : require("../../assets/images/salon-hero-1.png"))}
              style={s.heroImage}
            />
          )}
          <View style={s.imageOverlay} />
          <View style={s.topBtns}>
            <TouchableOpacity style={s.circleBtn} onPress={() => router.back()} activeOpacity={0.8}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity style={s.circleBtn} onPress={handleFavorite} activeOpacity={0.8}>
                <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? colors.error : "#fff"} />
              </TouchableOpacity>
              <TouchableOpacity style={s.circleBtn} activeOpacity={0.8}>
                <Ionicons name="share-social-outline" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          {(salon.images?.length ?? 0) > 1 && (
            <View style={s.imageDots}>
              {salon.images!.map((_, i) => (
                <View key={i} style={[s.imageDot, i === imageIndex && s.imageDotActive]} />
              ))}
            </View>
          )}
        </View>

        <View style={s.infoSection}>
          <Text style={s.salonName}>{salon.name}</Text>
          <View style={s.metaRow}>
            <StarRating rating={salon.rating} reviewCount={salon.reviewCount} />
            <View style={s.dot} />
            <Text style={s.metaText}>{salon.distance}</Text>
            <View style={s.dot} />
            <Text style={s.metaText}>{salon.priceTier}</Text>
            <View style={s.dot} />
            <StatusBadge type={salon.openNow ? "open" : "closed"} />
          </View>
          <Text style={s.metaText}>{salon.address}</Text>
        </View>

        <View style={s.actionsRow}>
          <TouchableOpacity style={s.actionBtn} onPress={() => Linking.openURL(`tel:${salon.phone.replace(/\s/g, "")}`)} activeOpacity={0.8}>
            <View style={[s.actionBtnIcon, { backgroundColor: colors.primary + "15" }]}>
              <Ionicons name="call" size={20} color={colors.primary} />
            </View>
            <Text style={s.actionBtnText}>{t("call")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => router.push({ pathname: "/chat/[id]", params: { id: salon.id, name: salon.name, type: "salon" } } as any)}
            activeOpacity={0.8}
          >
            <View style={[s.actionBtnIcon, { backgroundColor: colors.primary + "15" }]}>
              <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
            </View>
            <Text style={s.actionBtnText}>Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionBtn} activeOpacity={0.8}>
            <View style={s.actionBtnIcon}><Ionicons name="navigate-outline" size={20} color={colors.gray800} /></View>
            <Text style={s.actionBtnText}>{t("directions")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionBtn} activeOpacity={0.8}>
            <View style={s.actionBtnIcon}><Ionicons name="share-social-outline" size={20} color={colors.gray800} /></View>
            <Text style={s.actionBtnText}>{t("share")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionBtn} onPress={handleFavorite} activeOpacity={0.8}>
            <View style={s.actionBtnIcon}>
              <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={20} color={isFavorite ? colors.error : colors.gray800} />
            </View>
            <Text style={s.actionBtnText}>{isFavorite ? t("savedSalon") : t("saveSalon")}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.tabBar}>
          {DETAIL_TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab} style={[s.tab, activeTab === i && s.tabActive]}
              onPress={() => setActiveTab(i)} activeOpacity={0.8}
            >
              <Text style={[s.tabText, activeTab === i && s.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.tabContent}>
          {activeTab === 0 && (
            <>
              {salon.services.map((sv) => (
                <View key={sv.id} style={s.serviceCard}>
                  <View style={s.serviceInfo}>
                    <Text style={s.serviceName}>{sv.name}</Text>
                    <Text style={s.serviceDesc} numberOfLines={2}>{sv.description}</Text>
                    <View style={s.serviceDuration}>
                      <Ionicons name="time-outline" size={12} color={colors.gray400} />
                      <Text style={s.serviceDurationText}>{sv.duration} {t("min")}</Text>
                    </View>
                  </View>
                  <View style={s.serviceRight}>
                    <Text style={s.servicePrice}>₹{sv.price}</Text>
                    <TouchableOpacity
                      style={s.addBtn}
                      onPress={() => router.push({ pathname: "/booking/[salonId]", params: { salonId: salon.id, serviceId: sv.id } } as any)}
                      activeOpacity={0.85}
                    >
                      <Text style={s.addBtnText}>{t("book")}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <View style={{ height: 16 }} />
              <Text style={{ fontSize: 14, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 14 }}>
                {t("ourTeam")}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {salon.stylists.map((stylist) => (
                  <View key={stylist.id} style={s.stylistCard}>
                    <View style={s.stylistAvatar}>
                      <Text style={s.stylistInitial}>{stylist.name.charAt(0)}</Text>
                    </View>
                    <Text style={s.stylistName}>{stylist.name.split(" ")[0]}</Text>
                    <Text style={s.stylistRole}>{stylist.role}</Text>
                    <StarRating rating={stylist.rating} size={11} />
                  </View>
                ))}
              </ScrollView>
            </>
          )}
          {activeTab === 1 && (
            <>
              {MOCK_REVIEWS.map((review) => (
                <View key={review.id} style={s.reviewCard}>
                  <View style={s.reviewHeader}>
                    <Text style={s.reviewAuthor}>{review.author}</Text>
                    <Text style={s.reviewDate}>{review.date}</Text>
                  </View>
                  <StarRating rating={review.rating} size={13} />
                  <Text style={[s.reviewText, { marginTop: 6 }]}>{review.text}</Text>
                </View>
              ))}
            </>
          )}
          {activeTab === 2 && (
            <>
              <Text style={s.aboutText}>{salon.about}</Text>
              <Text style={{ fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 10 }}>
                {t("amenities")}
              </Text>
              <View style={s.amenityRow}>
                {salon.amenities.map((amenity) => (
                  <View key={amenity} style={s.amenityChip}>
                    <Ionicons name={(AMENITY_ICONS[amenity] || "checkmark-circle-outline") as any} size={15} color={colors.primary} />
                    <Text style={s.amenityText}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>

        <View style={s.bottomPad} />
      </ScrollView>

      <View style={s.bookingBar}>
        <TouchableOpacity
          style={s.bookBtn}
          onPress={() => router.push({ pathname: "/booking/[salonId]", params: { salonId: salon.id } } as any)}
          activeOpacity={0.85}
        >
          <Text style={s.bookBtnText}>{t("bookAppointment")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
