import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInDown, FadeInRight } from "react-native-reanimated";
import { useApp } from "@/context/AppContext";
import { SALONS } from "@/data/salons";
import { useColors } from "@/hooks/useColors";

type Style = {
  id: string;
  name: string;
  desc: string;
  image: any;
  matchTags: string[]; // salon tags that can do this
  audience: "male" | "female" | "all";
};

const STYLES: Style[] = [
  {
    id: "textured-crop",
    name: "Textured Crop",
    desc: "Short on the sides with textured length on top — modern and easy to maintain.",
    image: require("../assets/images/styles/textured-crop.png"),
    matchTags: ["Haircut", "Beard"],
    audience: "male",
  },
  {
    id: "mullet",
    name: "Modern Mullet",
    desc: "Bold business in front, party at the back — the comeback cut of the decade.",
    image: require("../assets/images/styles/mullet.png"),
    matchTags: ["Haircut"],
    audience: "male",
  },
  {
    id: "fade-pompadour",
    name: "Faded Pompadour",
    desc: "Volume on top with a sharp skin fade — sharp and statement-making.",
    image: require("../assets/images/styles/fade-pompadour.png"),
    matchTags: ["Haircut", "Beard"],
    audience: "male",
  },
  {
    id: "buzz-beard",
    name: "Buzz Cut + Beard",
    desc: "Effortlessly low-maintenance with a sculpted beard for definition.",
    image: require("../assets/images/styles/buzz-beard.png"),
    matchTags: ["Haircut", "Beard"],
    audience: "male",
  },
  {
    id: "curtain-fringe",
    name: "Curtain Fringe",
    desc: "Soft, longer fringe that frames the face — youthful and on-trend.",
    image: require("../assets/images/styles/curtain-fringe.png"),
    matchTags: ["Haircut"],
    audience: "all",
  },
  {
    id: "soft-lob",
    name: "Soft Layered Lob",
    desc: "Shoulder-length cut with face-framing layers — flattering on most face shapes.",
    image: require("../assets/images/styles/soft-lob.png"),
    matchTags: ["Haircut", "Hair Color", "Hair Spa"],
    audience: "female",
  },
  {
    id: "beach-waves",
    name: "Beach Waves",
    desc: "Loose, effortless waves with natural movement and texture.",
    image: require("../assets/images/styles/beach-waves.png"),
    matchTags: ["Hair Spa", "Haircut"],
    audience: "female",
  },
  {
    id: "balayage",
    name: "Sun-Kissed Balayage",
    desc: "Hand-painted highlights that create a soft, natural color gradient.",
    image: require("../assets/images/styles/balayage.png"),
    matchTags: ["Hair Color"],
    audience: "female",
  },
  {
    id: "sleek-bob",
    name: "Sleek Bob",
    desc: "Sharp chin-length bob with glossy finish — confident and chic.",
    image: require("../assets/images/styles/sleek-bob.png"),
    matchTags: ["Haircut"],
    audience: "female",
  },
  {
    id: "bridal-updo",
    name: "Bridal Updo",
    desc: "Romantic, elegant updo perfect for your special day.",
    image: require("../assets/images/styles/bridal-updo.png"),
    matchTags: ["Bridal"],
    audience: "female",
  },
];

export default function HairstyleAIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, savedHairstyles, addSavedHairstyle } = useApp();

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  const initialGender: "male" | "female" =
    user?.gender?.toLowerCase() === "female" ? "female" : "male";
  const [genderFilter, setGenderFilter] = useState<"male" | "female">(initialGender);
  const transformRef = useRef<View>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const visibleStyles = useMemo(() => {
    return STYLES.filter((s) => s.audience === genderFilter || s.audience === "all");
  }, [genderFilter]);

  const selectedStyle = useMemo(
    () => visibleStyles.find((s) => s.id === selectedStyleId) || null,
    [selectedStyleId, visibleStyles]
  );

  const matchedSalons = useMemo(() => {
    if (!selectedStyle) return [];
    return SALONS.filter((salon) =>
      salon.tags.some((tag) =>
        selectedStyle.matchTags.some((mt) => tag.toLowerCase().includes(mt.toLowerCase()))
      )
    )
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
  }, [selectedStyle]);

  async function pickFromGallery() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Please allow access to your photos to upload an image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setSelectedStyleId(null);
    }
  }

  async function takePhoto() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Please allow camera access to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setSelectedStyleId(null);
    }
  }

  function selectStyle(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedStyleId(id);
  }

  function saveLook() {
    if (!selectedStyle || !photoUri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addSavedHairstyle({
      uri: photoUri,
      styleName: selectedStyle.name,
      description: selectedStyle.desc,
    });
    Alert.alert("Saved!", `${selectedStyle.name} has been added to your saved looks.`);
  }

  function bookAtSalon(salonId: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/salon/[id]", params: { id: salonId } } as any);
  }

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.gray50 },
    header: {
      backgroundColor: colors.background,
      paddingTop: topPad + 8,
      paddingHorizontal: 16, paddingBottom: 14,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
      flexDirection: "row", alignItems: "center", gap: 12,
    },
    backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
    headerTitle: { fontSize: 18, fontFamily: "Poppins_700Bold", color: colors.gray800, flex: 1 },
    aiBadge: {
      flexDirection: "row", alignItems: "center", gap: 4,
      backgroundColor: colors.primary + "18",
      paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12,
    },
    aiBadgeText: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.primary },

    /* Step indicator */
    stepRow: {
      flexDirection: "row", alignItems: "center",
      paddingHorizontal: 16, paddingVertical: 12, gap: 8,
      backgroundColor: colors.background,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    step: { flexDirection: "row", alignItems: "center", gap: 6 },
    stepCircle: {
      width: 22, height: 22, borderRadius: 11,
      backgroundColor: colors.gray100,
      alignItems: "center", justifyContent: "center",
    },
    stepCircleDone: { backgroundColor: colors.primary },
    stepCircleText: { fontSize: 11, fontFamily: "Poppins_700Bold", color: colors.gray600 },
    stepCircleTextDone: { color: "#fff" },
    stepLabel: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    stepLabelActive: { color: colors.gray800, fontFamily: "Poppins_600SemiBold" },
    stepDivider: { flex: 1, height: 1, backgroundColor: colors.gray100 },

    /* Step 1 — pick photo */
    pickerCard: {
      backgroundColor: colors.background,
      borderRadius: 16, marginHorizontal: 16, marginTop: 16,
      borderWidth: 2, borderColor: colors.primary + "30",
      borderStyle: "dashed",
      paddingVertical: 28, paddingHorizontal: 20,
      alignItems: "center", gap: 8,
    },
    pickerIconCircle: {
      width: 64, height: 64, borderRadius: 32,
      backgroundColor: colors.primary + "12",
      alignItems: "center", justifyContent: "center",
    },
    pickerTitle: { fontSize: 15, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginTop: 4 },
    pickerSub: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600, textAlign: "center", paddingHorizontal: 10 },
    pickerBtnRow: { flexDirection: "row", gap: 10, marginTop: 12, width: "100%" },
    pickerBtn: {
      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
      paddingVertical: 12, borderRadius: 12,
      backgroundColor: colors.primary,
    },
    pickerBtnSecondary: {
      backgroundColor: colors.background,
      borderWidth: 1.5, borderColor: colors.primary,
    },
    pickerBtnText: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    pickerBtnTextSecondary: { color: colors.primary },

    /* Step 2 — your photo + style picker */
    photoCard: {
      backgroundColor: colors.background,
      marginHorizontal: 16, marginTop: 16, borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100,
    },
    yourPhotoRow: {
      flexDirection: "row", padding: 12, alignItems: "center", gap: 12,
    },
    yourPhotoImg: {
      width: 64, height: 64, borderRadius: 12,
      borderWidth: 2, borderColor: colors.primary + "40",
    },
    yourPhotoInfo: { flex: 1 },
    yourPhotoLabel: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },
    yourPhotoTitle: { fontSize: 14, fontFamily: "Poppins_600SemiBold", color: colors.gray800, marginTop: 2 },
    changeBtn: {
      flexDirection: "row", alignItems: "center", gap: 4,
      backgroundColor: colors.gray50, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8,
      borderWidth: 1, borderColor: colors.gray100,
    },
    changeBtnText: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },

    sectionHeader: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      paddingHorizontal: 16, paddingTop: 22, paddingBottom: 4,
    },
    sectionTitle: { fontSize: 17, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    sectionHint: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600, paddingHorizontal: 16, paddingBottom: 10 },

    genderToggle: {
      flexDirection: "row",
      backgroundColor: colors.gray100,
      borderRadius: 12,
      padding: 4,
      marginHorizontal: 16,
      marginTop: 4,
      marginBottom: 6,
    },
    genderToggleBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 9,
      borderRadius: 9,
    },
    genderToggleBtnActive: {
      backgroundColor: colors.background,
      shadowColor: "#000", shadowOpacity: 0.08, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 2,
    },
    genderToggleText: {
      fontSize: 13, fontFamily: "Poppins_500Medium", color: colors.gray600,
    },
    genderToggleTextActive: { color: colors.primary, fontFamily: "Poppins_700Bold" },

    styleScroll: { paddingHorizontal: 16, paddingVertical: 4, gap: 12 },
    styleCard: {
      width: 160,
      backgroundColor: colors.background, borderRadius: 14,
      borderWidth: 2, borderColor: colors.gray100,
      overflow: "hidden",
    },
    styleCardSelected: {
      borderColor: colors.primary,
      shadowColor: colors.primary, shadowOpacity: 0.25, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 4,
    },
    styleCardImg: { width: "100%", height: 110, resizeMode: "cover" },
    styleCardSelectedBadge: {
      position: "absolute", top: 8, right: 8,
      backgroundColor: colors.primary,
      width: 26, height: 26, borderRadius: 13,
      alignItems: "center", justifyContent: "center",
    },
    styleCardBody: { padding: 10, gap: 2 },
    styleCardName: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    styleCardDesc: { fontSize: 10, fontFamily: "Poppins_400Regular", color: colors.gray600, lineHeight: 14 },

    /* Step 3 — preview transformation */
    transformCard: {
      backgroundColor: colors.background,
      marginHorizontal: 16, marginTop: 14, borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100,
    },
    transformHeader: {
      flexDirection: "row", alignItems: "center", gap: 8,
      paddingHorizontal: 14, paddingVertical: 12,
      borderBottomWidth: 1, borderBottomColor: colors.gray100,
    },
    transformLabel: { fontSize: 13, fontFamily: "Poppins_700Bold", color: colors.gray800, flex: 1 },
    transformTag: {
      flexDirection: "row", alignItems: "center", gap: 4,
      backgroundColor: colors.primary + "15",
      paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
    },
    transformTagText: { fontSize: 10, fontFamily: "Poppins_700Bold", color: colors.primary },

    beforeAfter: {
      flexDirection: "row", padding: 12, gap: 10,
    },
    baCol: { flex: 1, gap: 6 },
    baLabel: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: colors.gray600, textAlign: "center" },
    baImgWrap: { borderRadius: 12, overflow: "hidden", aspectRatio: 1, position: "relative" },
    baImg: { width: "100%", height: "100%", resizeMode: "cover" },
    baImgOverlay: {
      position: "absolute", bottom: 6, left: 6, right: 6,
      backgroundColor: "rgba(0,0,0,0.55)",
      paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4,
    },
    baImgOverlayText: { fontSize: 10, fontFamily: "Poppins_600SemiBold", color: "#fff" },
    baArrow: {
      position: "absolute", top: "50%", left: "50%",
      marginLeft: -16, marginTop: -16,
      width: 32, height: 32, borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center",
      shadowColor: "#000", shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 4,
    },

    transformActions: {
      flexDirection: "row", padding: 12, gap: 8,
      borderTopWidth: 1, borderTopColor: colors.gray100,
    },
    transformActionBtn: {
      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
      paddingVertical: 11, borderRadius: 12,
    },
    transformSavedBtn: {
      backgroundColor: colors.background,
      borderWidth: 1, borderColor: colors.gray100,
    },
    transformSavedBtnText: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },

    transformDesc: {
      fontSize: 12, fontFamily: "Poppins_400Regular",
      color: colors.gray600, lineHeight: 18,
      paddingHorizontal: 14, paddingBottom: 14,
    },

    /* Suggested salons */
    salonCard: {
      flexDirection: "row", gap: 12,
      backgroundColor: colors.background,
      marginHorizontal: 16, marginBottom: 10,
      borderRadius: 14, padding: 12,
      borderWidth: 1, borderColor: colors.gray100,
      alignItems: "center",
    },
    salonImg: { width: 64, height: 64, borderRadius: 12 },
    salonInfo: { flex: 1, gap: 2 },
    salonName: { fontSize: 14, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    salonMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
    salonRatingPill: {
      flexDirection: "row", alignItems: "center", gap: 3,
      backgroundColor: "#FEF3C7",
      paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
    },
    salonRatingText: { fontSize: 10, fontFamily: "Poppins_700Bold", color: "#92400E" },
    salonArea: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600 },
    salonTagsRow: { flexDirection: "row", gap: 4, marginTop: 4, flexWrap: "wrap" },
    salonTag: {
      fontSize: 9, fontFamily: "Poppins_500Medium",
      color: colors.primary,
      backgroundColor: colors.primary + "15",
      paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
    },
    salonBookBtn: {
      backgroundColor: colors.primary,
      paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10,
      flexDirection: "row", alignItems: "center", gap: 4,
    },
    salonBookText: { fontSize: 11, fontFamily: "Poppins_600SemiBold", color: "#fff" },

    suggestHeader: {
      paddingHorizontal: 16, paddingTop: 22, paddingBottom: 8, gap: 4,
    },
    suggestTitle: { fontSize: 16, fontFamily: "Poppins_700Bold", color: colors.gray800 },
    suggestSub: { fontSize: 12, fontFamily: "Poppins_400Regular", color: colors.gray600 },

    /* Saved */
    savedCard: {
      flexDirection: "row", gap: 12,
      backgroundColor: colors.background,
      marginHorizontal: 16, marginBottom: 8,
      borderRadius: 12, overflow: "hidden",
      borderWidth: 1, borderColor: colors.gray100,
    },
    savedThumb: { width: 64, height: 64 },
    savedInfo: { flex: 1, padding: 10, justifyContent: "center" },
    savedName: { fontSize: 13, fontFamily: "Poppins_600SemiBold", color: colors.gray800 },
    savedDesc: { fontSize: 11, fontFamily: "Poppins_400Regular", color: colors.gray600, marginTop: 2 },
    savedBadgeRow: {
      flexDirection: "row", alignItems: "center", gap: 4,
      paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
      backgroundColor: colors.gray50, alignSelf: "flex-start",
      marginHorizontal: 16, marginBottom: 4,
    },
    savedBadgeRowText: { fontSize: 11, fontFamily: "Poppins_500Medium", color: colors.gray600 },

    bottomPad: { height: 50 },
  });

  const step = !photoUri ? 1 : !selectedStyle ? 2 : 3;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>AI Hairstyle Studio</Text>
        <View style={s.aiBadge}>
          <Ionicons name="sparkles" size={11} color={colors.primary} />
          <Text style={s.aiBadgeText}>AI</Text>
        </View>
      </View>

      {/* Step indicator */}
      <View style={s.stepRow}>
        {[
          { n: 1, label: "Add Photo" },
          { n: 2, label: "Pick Style" },
          { n: 3, label: "Book Shop" },
        ].map((st, i, arr) => (
          <React.Fragment key={st.n}>
            <View style={s.step}>
              <View style={[s.stepCircle, step >= st.n && s.stepCircleDone]}>
                {step > st.n ? (
                  <Ionicons name="checkmark" size={13} color="#fff" />
                ) : (
                  <Text style={[s.stepCircleText, step >= st.n && s.stepCircleTextDone]}>{st.n}</Text>
                )}
              </View>
              <Text style={[s.stepLabel, step === st.n && s.stepLabelActive]}>{st.label}</Text>
            </View>
            {i < arr.length - 1 && <View style={s.stepDivider} />}
          </React.Fragment>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* STEP 1: pick photo */}
        {!photoUri && (
          <Animated.View entering={FadeIn.duration(280)}>
            <View style={s.pickerCard}>
              <View style={s.pickerIconCircle}>
                <Ionicons name="images" size={28} color={colors.primary} />
              </View>
              <Text style={s.pickerTitle}>Add a photo to begin</Text>
              <Text style={s.pickerSub}>
                Best results: face clearly visible, good lighting, no sunglasses or hats
              </Text>
              <View style={s.pickerBtnRow}>
                <TouchableOpacity style={s.pickerBtn} onPress={takePhoto} activeOpacity={0.85}>
                  <Ionicons name="camera" size={16} color="#fff" />
                  <Text style={s.pickerBtnText}>Open Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.pickerBtn, s.pickerBtnSecondary]} onPress={pickFromGallery} activeOpacity={0.85}>
                  <Ionicons name="image" size={16} color={colors.primary} />
                  <Text style={[s.pickerBtnText, s.pickerBtnTextSecondary]}>Upload</Text>
                </TouchableOpacity>
              </View>
            </View>

            {savedHairstyles.length > 0 && (
              <View>
                <View style={s.suggestHeader}>
                  <Text style={s.suggestTitle}>Your Saved Looks</Text>
                  <Text style={s.suggestSub}>{savedHairstyles.length} look{savedHairstyles.length === 1 ? "" : "s"} saved</Text>
                </View>
                {savedHairstyles.slice(0, 6).map((h) => (
                  <View key={h.id} style={s.savedCard}>
                    {h.uri ? <Image source={{ uri: h.uri }} style={s.savedThumb} /> : <View style={s.savedThumb} />}
                    <View style={s.savedInfo}>
                      <Text style={s.savedName} numberOfLines={1}>{h.styleName}</Text>
                      <Text style={s.savedDesc} numberOfLines={2}>{h.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>
        )}

        {/* STEP 2 & 3: photo loaded */}
        {photoUri && (
          <Animated.View entering={FadeIn.duration(280)}>
            <View style={s.photoCard}>
              <View style={s.yourPhotoRow}>
                <Image source={{ uri: photoUri }} style={s.yourPhotoImg} />
                <View style={s.yourPhotoInfo}>
                  <Text style={s.yourPhotoLabel}>YOUR PHOTO</Text>
                  <Text style={s.yourPhotoTitle}>Looking great! 👋</Text>
                </View>
                <TouchableOpacity style={s.changeBtn} onPress={takePhoto} activeOpacity={0.8}>
                  <Ionicons name="camera-reverse" size={13} color={colors.gray800} />
                  <Text style={s.changeBtnText}>Change</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Style picker */}
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Try a Style</Text>
            </View>
            <Text style={s.sectionHint}>Choose your style category, then tap a look to preview</Text>

            <View style={s.genderToggle}>
              {(["male", "female"] as const).map((g) => {
                const active = genderFilter === g;
                return (
                  <TouchableOpacity
                    key={g}
                    style={[s.genderToggleBtn, active && s.genderToggleBtnActive]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setGenderFilter(g);
                      setSelectedStyleId(null);
                    }}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name={g === "male" ? "man" : "woman"}
                      size={15}
                      color={active ? colors.primary : colors.gray600}
                    />
                    <Text style={[s.genderToggleText, active && s.genderToggleTextActive]}>
                      {g === "male" ? "Men's Styles" : "Women's Styles"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.styleScroll}
            >
              {visibleStyles.map((st, idx) => {
                const isSelected = selectedStyleId === st.id;
                return (
                  <Animated.View key={st.id} entering={FadeInRight.delay(idx * 40).duration(220)}>
                    <TouchableOpacity
                      style={[s.styleCard, isSelected && s.styleCardSelected]}
                      onPress={() => selectStyle(st.id)}
                      activeOpacity={0.85}
                    >
                      <Image source={st.image} style={s.styleCardImg} />
                      {isSelected && (
                        <View style={s.styleCardSelectedBadge}>
                          <Ionicons name="checkmark" size={16} color="#fff" />
                        </View>
                      )}
                      <View style={s.styleCardBody}>
                        <Text style={s.styleCardName}>{st.name}</Text>
                        <Text style={s.styleCardDesc} numberOfLines={2}>{st.desc}</Text>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </ScrollView>

            {/* Transformation preview */}
            {selectedStyle && (
              <Animated.View entering={FadeInDown.duration(280)} ref={transformRef}>
                <View style={s.transformCard}>
                  <View style={s.transformHeader}>
                    <Ionicons name="sparkles" size={16} color={colors.primary} />
                    <Text style={s.transformLabel}>{selectedStyle.name} on You</Text>
                    <View style={s.transformTag}>
                      <Ionicons name="flash" size={10} color={colors.primary} />
                      <Text style={s.transformTagText}>PREVIEW</Text>
                    </View>
                  </View>

                  <View style={s.beforeAfter}>
                    <View style={s.baCol}>
                      <Text style={s.baLabel}>BEFORE</Text>
                      <View style={s.baImgWrap}>
                        <Image source={{ uri: photoUri }} style={s.baImg} />
                        <View style={s.baImgOverlay}>
                          <Ionicons name="person" size={10} color="#fff" />
                          <Text style={s.baImgOverlayText}>Your photo</Text>
                        </View>
                      </View>
                    </View>
                    <View style={s.baCol}>
                      <Text style={s.baLabel}>AFTER</Text>
                      <View style={s.baImgWrap}>
                        <Image source={selectedStyle.image} style={s.baImg} />
                        <View style={s.baImgOverlay}>
                          <Ionicons name="sparkles" size={10} color="#fff" />
                          <Text style={s.baImgOverlayText}>{selectedStyle.name}</Text>
                        </View>
                      </View>
                    </View>
                    <View style={s.baArrow}>
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                    </View>
                  </View>

                  <Text style={s.transformDesc}>{selectedStyle.desc}</Text>

                  <View style={s.transformActions}>
                    <TouchableOpacity
                      style={[s.transformActionBtn, s.transformSavedBtn]}
                      onPress={saveLook}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="bookmark" size={14} color={colors.gray800} />
                      <Text style={s.transformSavedBtnText}>Save Look</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[s.transformActionBtn, { backgroundColor: colors.primary }]}
                      onPress={() => {
                        if (matchedSalons[0]) bookAtSalon(matchedSalons[0].id);
                      }}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="cut" size={14} color="#fff" />
                      <Text style={[s.transformSavedBtnText, { color: "#fff" }]}>Book Top Match</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Suggested salons */}
                <View style={s.suggestHeader}>
                  <Text style={s.suggestTitle}>Try this shop to get this style</Text>
                  <Text style={s.suggestSub}>
                    {matchedSalons.length} salon{matchedSalons.length === 1 ? "" : "s"} near you can do {selectedStyle.name}
                  </Text>
                </View>

                {matchedSalons.map((salon, idx) => (
                  <Animated.View key={salon.id} entering={FadeInDown.delay(idx * 60).duration(220)}>
                    <TouchableOpacity
                      style={s.salonCard}
                      activeOpacity={0.85}
                      onPress={() => bookAtSalon(salon.id)}
                    >
                      <Image source={salon.coverImage} style={s.salonImg} />
                      <View style={s.salonInfo}>
                        <Text style={s.salonName} numberOfLines={1}>{salon.name}</Text>
                        <View style={s.salonMeta}>
                          <View style={s.salonRatingPill}>
                            <Ionicons name="star" size={10} color="#92400E" />
                            <Text style={s.salonRatingText}>{salon.rating}</Text>
                          </View>
                          <Text style={s.salonArea} numberOfLines={1}>{salon.area} · {salon.distance}</Text>
                        </View>
                        <View style={s.salonTagsRow}>
                          {salon.tags.slice(0, 3).map((tag) => (
                            <Text key={tag} style={s.salonTag}>{tag}</Text>
                          ))}
                        </View>
                      </View>
                      <View style={s.salonBookBtn}>
                        <Text style={s.salonBookText}>Book</Text>
                        <Ionicons name="arrow-forward" size={11} color="#fff" />
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                ))}

                {matchedSalons.length === 0 && (
                  <View style={[s.salonCard, { justifyContent: "center" }]}>
                    <Ionicons name="information-circle" size={20} color={colors.gray400} />
                    <Text style={[s.salonArea, { flex: 1 }]}>
                      No salons in your area specialize in this style yet. Try another style above!
                    </Text>
                  </View>
                )}
              </Animated.View>
            )}

            {!selectedStyle && (
              <View style={[s.salonCard, { marginTop: 16, justifyContent: "center", borderStyle: "dashed", borderWidth: 2, borderColor: colors.primary + "30", backgroundColor: colors.primary + "08" }]}>
                <Ionicons name="arrow-up" size={20} color={colors.primary} />
                <Text style={[s.salonArea, { flex: 1, color: colors.gray800 }]}>
                  Pick a style above to preview it on you and find shops that can do it.
                </Text>
              </View>
            )}
          </Animated.View>
        )}

        <View style={s.bottomPad} />
      </ScrollView>
    </View>
  );
}
