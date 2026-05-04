import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";

type BusinessType = "salon_owner" | "freelancer";

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("salon_owner");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) return;
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
          phone,
          role: businessType === "salon_owner" ? "owner" : "freelancer",
        },
      },
    });
    setLoading(false);
    if (error) {
      Alert.alert("Registration failed", error.message);
    }
    // Navigation handled by _layout.tsx auth listener
  };

  const isValid = name.trim().length >= 2 && email.includes("@") && password.length >= 6;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + 20 }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color="#1a1a1a" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Register your business</Text>
        <Text style={styles.subtitle}>Set up your Saloon Manager account</Text>

        <View style={styles.typeRow}>
          {([
            { value: "salon_owner" as BusinessType, icon: "scissors", label: "Salon Owner" },
            { value: "freelancer" as BusinessType, icon: "briefcase", label: "Freelancer" },
          ]).map((t) => (
            <TouchableOpacity
              key={t.value}
              onPress={() => setBusinessType(t.value)}
              style={[styles.typeCard, businessType === t.value && styles.typeCardActive]}
            >
              <Feather name={t.icon as any} size={20} color={businessType === t.value ? "#7c3aed" : "#888"} />
              <Text style={[styles.typeLabel, businessType === t.value && styles.typeLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {[
          { label: "Your Name", value: name, onChange: setName, placeholder: "Full name", autoCapitalize: "words" as const },
          { label: "Email", value: email, onChange: setEmail, placeholder: "you@yoursalon.com", keyboardType: "email-address" as const, autoCapitalize: "none" as const },
          { label: "Phone", value: phone, onChange: setPhone, placeholder: "+91 98765 43210", keyboardType: "phone-pad" as const },
          { label: "Password", value: password, onChange: setPassword, placeholder: "Min. 6 characters", secureTextEntry: true },
        ].map(({ label, ...props }) => (
          <View key={label} style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
              {...props}
              placeholderTextColor="#aaa"
              style={styles.input}
            />
          </View>
        ))}

        <TouchableOpacity
          style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
          onPress={handleRegister}
          disabled={!isValid || loading}
          activeOpacity={0.8}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Business Account</Text>}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already registered? </Text>
          <TouchableOpacity onPress={() => router.replace("/auth/login")}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  backBtn: { paddingHorizontal: 20, paddingVertical: 8 },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  title: { fontSize: 26, fontFamily: "Poppins_700Bold", color: "#1a1a1a", marginBottom: 6 },
  subtitle: { fontSize: 14, fontFamily: "Poppins_400Regular", color: "#888", marginBottom: 24 },
  typeRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  typeCard: {
    flex: 1, alignItems: "center", padding: 16, gap: 8,
    borderWidth: 1.5, borderColor: "#e5e5e5", borderRadius: 12,
  },
  typeCardActive: { borderColor: "#7c3aed", backgroundColor: "#f3f0ff" },
  typeLabel: { fontSize: 13, fontFamily: "Poppins_500Medium", color: "#888" },
  typeLabelActive: { color: "#7c3aed" },
  field: { marginBottom: 18 },
  label: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: "#555", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  input: {
    height: 52, borderWidth: 1.5, borderColor: "#e5e5e5", borderRadius: 12,
    paddingHorizontal: 16, fontSize: 15, fontFamily: "Poppins_400Regular", color: "#1a1a1a",
  },
  btn: {
    height: 54, backgroundColor: "#7c3aed", borderRadius: 14,
    alignItems: "center", justifyContent: "center", marginTop: 8,
  },
  btnDisabled: { backgroundColor: "#c4b5fd" },
  btnText: { fontSize: 16, fontFamily: "Poppins_600SemiBold", color: "#fff" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  footerText: { fontSize: 14, fontFamily: "Poppins_400Regular", color: "#888" },
  footerLink: { fontSize: 14, fontFamily: "Poppins_600SemiBold", color: "#7c3aed" },
});
