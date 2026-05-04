import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useT } from "@/hooks/useT";
import { LANGUAGES } from "@/i18n/translations";

export default function LanguageScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const { language, setLanguage } = useApp();

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Feather name="arrow-left" size={22} color={colors.gray800} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.gray800 }]}>{t("language_title")}</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: botPad + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primaryLight }]}>
            <Feather name="globe" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.introTitle, { color: colors.gray800 }]}>{t("language_title")}</Text>
          <Text style={[styles.introSub, { color: colors.gray500 }]}>{t("language_subtitle")}</Text>
        </View>

        <View style={[styles.list, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {LANGUAGES.map((lang, i) => {
            const selected = language === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                onPress={() => {
                  setLanguage(lang.code);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }}
                style={[
                  styles.row,
                  i < LANGUAGES.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.nativeLabel, { color: colors.gray800 }]}>{lang.nativeLabel}</Text>
                  <Text style={[styles.englishLabel, { color: colors.gray500 }]}>{lang.label}</Text>
                </View>
                {selected ? (
                  <View style={[styles.checkBox, { backgroundColor: colors.primary }]}>
                    <Feather name="check" size={14} color="#fff" />
                  </View>
                ) : (
                  <View style={[styles.checkBox, { borderColor: colors.border, borderWidth: 1.5 }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.note, { color: colors.gray500 }]}>
          The app translates immediately. Some content may stay in English where translation isn't available.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: "Poppins_600SemiBold" },
  intro: { alignItems: "center", padding: 24, gap: 8 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  introTitle: { fontSize: 18, fontFamily: "Poppins_700Bold" },
  introSub: { fontSize: 13, fontFamily: "Poppins_400Regular", textAlign: "center" },
  list: {
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  nativeLabel: { fontSize: 16, fontFamily: "Poppins_600SemiBold" },
  englishLabel: { fontSize: 12, fontFamily: "Poppins_400Regular", marginTop: 2 },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  note: { fontSize: 11, fontFamily: "Poppins_400Regular", textAlign: "center", marginTop: 16, paddingHorizontal: 24 },
});
