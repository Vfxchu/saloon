import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import { HOME_SERVICE_PROVIDERS, PROVIDER_PHONES } from "@/data/homeServices";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

function StarInput({ rating, onChange }: { rating: number; onChange: (r: number) => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange(star)} activeOpacity={0.8}>
          <Ionicons name={star <= rating ? "star" : "star-outline"} size={28} color="#F59E0B" />
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function HomeServiceDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { homeServiceFavorites, toggleHomeServiceFavorite, reviews, addReview, user } = useApp();

  const provider = HOME_SERVICE_PROVIDERS.find((p) => p.id === id);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  if (!provider) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Provider not found</Text>
      </View>
    );
  }

  const isFavorite = homeServiceFavorites.includes(provider.id);
  const phone = PROVIDER_PHONES[provider.id];
  const providerReviews = reviews.filter((r) => r.entityId === provider.id && r.entityType === "provider");

  const totalPrice = provider.services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);
  const totalDuration = provider.services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.duration, 0);

  function toggleService(id: string) {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function getGenderLabel(gender?: string) {
    if (!gender) return "Client";
    const g = gender.toLowerCase();
    if (g === "male" || g === "man") return "Male Client";
    if (g === "female" || g === "woman") return "Female Client";
    return "Client";
  }

  function handleSubmitReview() {
    if (!reviewText.trim()) return;
    const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    addReview({
      id: `rev_${Date.now()}`,
      entityId: provider.id,
      entityType: "provider",
      rating: reviewRating,
      text: reviewText.trim(),
      genderLabel: getGenderLabel(user?.gender),
      reviewerName: user?.name || "Anonymous",
      date: today,
    });
    setReviewText("");
    setReviewRating(5);
    setShowReviewModal(false);
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    hero: { position: "relative", height: 220 },
    heroImage: { width: SCREEN_WIDTH, height: 220, resizeMode: "cover" },
    heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.3)" },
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
    rightBtns: { flexDirection: "row", gap: 8 },
    infoCard: {
      margin: 16, backgroundColor: colors.background, borderRadius: 14,
      padding: 16, borderWidth: 1, borderColor: colors.gray100,
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
      marginTop: -32,
    },
    categoryBadge: {
      alignSelf: "flex-start", backgroundColor: colors.primaryLight,
      borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8,
    },
    categoryBadgeText: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: colors.primary },
    providerName: { fontSize: 20, fontFamily: "Poppins_700Bold", color: colors.gray800, marginBottom: 6 },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 10 },
    ratingNum: { fontSize: 14, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    ratingCount: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    metaGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
    metaChip: {
      flexDirection: "row", alignItems: "center", gap: 5,
      backgroundColor: colors.gray50, borderRadius: 8,
      paddingHorizontal: 10, paddingVertical: 6,
      borderWidth: 1, borderColor: colors.gray100,
    },
    metaChipText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    actionRow: { flexDirection: "row", gap: 10 },
    actionBtn: {
      flex: 1, height: 42, borderRadius: 21,
      borderWidth: 1.5, borderColor: colors.primary,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    },
    actionBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.primary },
    section: { paddingHorizontal: 16, marginBottom: 16 },
    sectionTitle: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginBottom: 12 },
    descText: { fontSize: 14, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 22 },
    daysRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    dayChip: {
      borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
      backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primary,
    },
    dayChipText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.primaryDark },
    serviceRow: {
      flexDirection: "row", alignItems: "center", gap: 12,
      paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    checkbox: {
      width: 22, height: 22, borderRadius: 6, borderWidth: 1.5,
      borderColor: colors.border, alignItems: "center", justifyContent: "center",
    },
    checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
    serviceInfo: { flex: 1 },
    serviceName: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.gray800, marginBottom: 2 },
    serviceDesc: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 3 },
    serviceMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
    serviceMetaText: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    servicePrice: { fontSize: 15, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    reviewCard: {
      backgroundColor: colors.gray50, borderRadius: 10, padding: 12,
      marginBottom: 10, borderWidth: 1, borderColor: colors.gray100,
    },
    reviewTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
    reviewAuthor: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    reviewGender: {
      fontSize: 10, fontFamily: "Poppins_500Medium", color: colors.primary,
      backgroundColor: colors.primaryLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
    },
    reviewDate: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray400 },
    reviewText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 20 },
    writeReviewBtn: {
      flexDirection: "row", alignItems: "center", gap: 8,
      backgroundColor: colors.primaryLight, borderRadius: 10, padding: 12, marginBottom: 16,
    },
    writeReviewBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.primary },
    bottomBar: {
      backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.gray100,
      paddingHorizontal: 16, paddingTop: 12,
      paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 12,
    },
    summaryRow: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10,
    },
    summaryText: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    summaryPrice: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    bookBtn: {
      backgroundColor: colors.primary, borderRadius: 24, height: 50,
      alignItems: "center", justifyContent: "center",
    },
    bookBtnDisabled: { backgroundColor: colors.gray200 },
    bookBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    travelBanner: {
      flexDirection: "row", alignItems: "center", gap: 8,
      backgroundColor: colors.successLight, borderRadius: 10, padding: 10, marginBottom: 16,
    },
    travelText: { flex: 1, fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray800, lineHeight: 18 },
    bottomPad: { height: 120 },
    modalOverlay: {
      flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "flex-end",
    },
    modalSheet: {
      backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24,
      padding: 24, paddingBottom: (Platform.OS === "web" ? 24 : insets.bottom) + 24,
    },
    modalTitle: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800, marginBottom: 4 },
    modalSubtitle: { fontSize: 13, fontFamily: "Poppins_400Regular", color: colors.gray600, marginBottom: 20 },
    genderBadge: {
      alignSelf: "flex-start", backgroundColor: colors.primaryLight,
      paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 16,
    },
    genderBadgeText: { fontSize: 12, fontFamily: "Poppins_500Medium", color: colors.primary },
    reviewInput: {
      borderWidth: 1, borderColor: colors.gray100, borderRadius: 12,
      padding: 14, fontSize: 14, fontFamily: "Poppins_400Regular",
      color: colors.gray800, minHeight: 100, textAlignVertical: "top", marginTop: 16,
    },
    submitBtn: {
      backgroundColor: colors.primary, borderRadius: 24, height: 50,
      alignItems: "center", justifyContent: "center", marginTop: 16,
    },
    submitBtnDisabled: { backgroundColor: colors.gray200 },
    submitBtnText: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    cancelLink: {
      alignItems: "center", padding: 12, marginTop: 4,
    },
    cancelLinkText: { fontSize: 14, fontFamily: "Poppins_500Medium", color: colors.gray600 },
  });

  const MOCK_PROVIDER_REVIEWS = [
    { id: "pr1", reviewerName: "Anjali S.", genderLabel: "Female Client", rating: 5, date: "3 days ago", text: "Absolutely loved the service! So professional and thorough. Will book again." },
    { id: "pr2", reviewerName: "Rohan M.", genderLabel: "Male Client", rating: 4, date: "1 week ago", text: "Very punctual and skilled. Great experience overall." },
  ];

  const allReviews = [...providerReviews, ...MOCK_PROVIDER_REVIEWS];

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Image source={provider.coverImage} style={s.heroImage} />
          <View style={s.heroOverlay} />
          <View style={s.topBtns}>
            <TouchableOpacity style={s.circleBtn} onPress={() => router.back()} activeOpacity={0.8}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={s.rightBtns}>
              <TouchableOpacity
                style={s.circleBtn}
                onPress={() => toggleHomeServiceFavorite(provider.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={20}
                  color={isFavorite ? "#EF4444" : "#fff"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={s.infoCard}>
          <View style={s.categoryBadge}>
            <Text style={s.categoryBadgeText}>{provider.categoryLabel}</Text>
          </View>
          <Text style={s.providerName}>{provider.name}</Text>
          <View style={s.ratingRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= Math.floor(provider.rating) ? "star" : "star-outline"}
                size={14}
                color="#F59E0B"
              />
            ))}
            <Text style={s.ratingNum}>{provider.rating}</Text>
            <Text style={s.ratingCount}>({provider.reviewCount} reviews)</Text>
          </View>
          <View style={s.metaGrid}>
            <View style={s.metaChip}>
              <Ionicons name="location-outline" size={13} color={colors.primary} />
              <Text style={s.metaChipText}>{provider.location}</Text>
            </View>
            <View style={s.metaChip}>
              <Ionicons name="ribbon-outline" size={13} color={colors.primary} />
              <Text style={s.metaChipText}>{provider.experience} exp.</Text>
            </View>
            <View style={s.metaChip}>
              <Ionicons name="home-outline" size={13} color={colors.primary} />
              <Text style={s.metaChipText}>At-home service</Text>
            </View>
          </View>
          <View style={s.actionRow}>
            {phone && (
              <TouchableOpacity
                style={s.actionBtn}
                onPress={() => Linking.openURL(`tel:${phone.replace(/\s/g, "")}`)}
                activeOpacity={0.85}
              >
                <Ionicons name="call-outline" size={16} color={colors.primary} />
                <Text style={s.actionBtnText}>Call</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={s.actionBtn}
              onPress={() =>
                router.push({
                  pathname: "/chat/[id]" as any,
                  params: { id: provider.id, name: provider.name, type: "provider" },
                })
              }
              activeOpacity={0.85}
            >
              <Ionicons name="chatbubble-outline" size={16} color={colors.primary} />
              <Text style={s.actionBtnText}>Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.travelBanner}>
            <Ionicons name="navigate" size={16} color={colors.success} />
            <Text style={s.travelText}>{provider.travelNote}</Text>
          </View>
          <Text style={s.sectionTitle}>About</Text>
          <Text style={s.descText}>{provider.description}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Available On</Text>
          <View style={s.daysRow}>
            {provider.availableDays.map((day) => (
              <View key={day} style={s.dayChip}>
                <Text style={s.dayChipText}>{day}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Services — Select to Book</Text>
          {provider.services.map((sv) => {
            const checked = selectedServices.includes(sv.id);
            return (
              <TouchableOpacity
                key={sv.id}
                style={s.serviceRow}
                onPress={() => toggleService(sv.id)}
                activeOpacity={0.8}
              >
                <View style={[s.checkbox, checked && s.checkboxChecked]}>
                  {checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <View style={s.serviceInfo}>
                  <Text style={s.serviceName}>{sv.name}</Text>
                  <Text style={s.serviceDesc} numberOfLines={2}>{sv.description}</Text>
                  <View style={s.serviceMeta}>
                    <Ionicons name="time-outline" size={12} color={colors.gray400} />
                    <Text style={s.serviceMetaText}>{sv.duration} min</Text>
                  </View>
                </View>
                <Text style={s.servicePrice}>₹{sv.price}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Reviews ({allReviews.length})</Text>
          <TouchableOpacity style={s.writeReviewBtn} onPress={() => setShowReviewModal(true)} activeOpacity={0.85}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={s.writeReviewBtnText}>Write a Review</Text>
          </TouchableOpacity>
          {allReviews.map((rev) => (
            <Animated.View key={rev.id} style={s.reviewCard} entering={FadeIn.duration(300)}>
              <View style={s.reviewTop}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={s.reviewAuthor}>{rev.reviewerName}</Text>
                  <Text style={s.reviewGender}>{rev.genderLabel}</Text>
                </View>
                <Text style={s.reviewDate}>{rev.date}</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 2, marginBottom: 6 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons key={star} name={star <= rev.rating ? "star" : "star-outline"} size={12} color="#F59E0B" />
                ))}
              </View>
              <Text style={s.reviewText}>{rev.text}</Text>
            </Animated.View>
          ))}
        </View>

        <View style={s.bottomPad} />
      </ScrollView>

      <View style={s.bottomBar}>
        {selectedServices.length > 0 && (
          <View style={s.summaryRow}>
            <Text style={s.summaryText}>
              {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} · {totalDuration} min
            </Text>
            <Text style={s.summaryPrice}>₹{totalPrice}</Text>
          </View>
        )}
        <TouchableOpacity
          style={[s.bookBtn, selectedServices.length === 0 && s.bookBtnDisabled]}
          disabled={selectedServices.length === 0}
          onPress={() =>
            router.push({
              pathname: "/home-services/booking",
              params: {
                providerId: provider.id,
                serviceIds: selectedServices.join(","),
              },
            } as any)
          }
          activeOpacity={0.85}
        >
          <Text style={s.bookBtnText}>
            {selectedServices.length === 0 ? "Select Services to Book" : "Book at Home"}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showReviewModal} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowReviewModal(false)} activeOpacity={1} />
          <View style={s.modalSheet}>
            <Text style={s.modalTitle}>Write a Review</Text>
            <Text style={s.modalSubtitle}>Share your experience with {provider.name}</Text>
            <View style={s.genderBadge}>
              <Text style={s.genderBadgeText}>{getGenderLabel(user?.gender)}</Text>
            </View>
            <StarInput rating={reviewRating} onChange={setReviewRating} />
            <TextInput
              style={s.reviewInput}
              placeholder="Tell others about your experience..."
              placeholderTextColor={colors.gray400}
              value={reviewText}
              onChangeText={setReviewText}
              multiline
              numberOfLines={4}
            />
            <TouchableOpacity
              style={[s.submitBtn, !reviewText.trim() && s.submitBtnDisabled]}
              onPress={handleSubmitReview}
              disabled={!reviewText.trim()}
              activeOpacity={0.85}
            >
              <Text style={s.submitBtnText}>Submit Review</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelLink} onPress={() => setShowReviewModal(false)}>
              <Text style={s.cancelLinkText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
