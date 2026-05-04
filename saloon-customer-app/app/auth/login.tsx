import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      Alert.alert("Login failed", error.message);
    }
    // Navigation is handled by _layout.tsx auth listener
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + 20 }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color="#1a1a1a" />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your Saloon account</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#aaa"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              placeholderTextColor="#aaa"
              secureTextEntry={!showPass}
              style={[styles.input, { flex: 1, borderWidth: 0 }]}
            />
            <TouchableOpacity onPress={() => setShowPass((v) => !v)} style={styles.eyeBtn}>
              <Feather name={showPass ? "eye-off" : "eye"} size={18} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.loginBtn, (!email || !password || loading) && styles.loginBtnDisabled]}
          onPress={handleLogin}
          disabled={!email || !password || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginBtnText}>Sign In</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.replace("/auth/register")}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  backBtn: { paddingHorizontal: 20, paddingVertical: 8 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },
  title: { fontSize: 28, fontFamily: "Poppins_700Bold", color: "#1a1a1a", marginBottom: 6 },
  subtitle: { fontSize: 14, fontFamily: "Poppins_400Regular", color: "#888", marginBottom: 32 },
  field: { marginBottom: 18 },
  label: { fontSize: 12, fontFamily: "Poppins_600SemiBold", color: "#555", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  input: {
    height: 52, borderWidth: 1.5, borderColor: "#e5e5e5", borderRadius: 12,
    paddingHorizontal: 16, fontSize: 15, fontFamily: "Poppins_400Regular", color: "#1a1a1a",
  },
  passwordRow: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderColor: "#e5e5e5", borderRadius: 12,
    paddingHorizontal: 16,
  },
  eyeBtn: { padding: 4 },
  loginBtn: {
    height: 54, backgroundColor: "#7c3aed", borderRadius: 14,
    alignItems: "center", justifyContent: "center", marginTop: 8,
  },
  loginBtnDisabled: { backgroundColor: "#c4b5fd" },
  loginBtnText: { fontSize: 16, fontFamily: "Poppins_600SemiBold", color: "#fff" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  footerText: { fontSize: 14, fontFamily: "Poppins_400Regular", color: "#888" },
  footerLink: { fontSize: 14, fontFamily: "Poppins_600SemiBold", color: "#7c3aed" },
});
