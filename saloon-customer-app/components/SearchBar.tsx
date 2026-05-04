import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
  onPress?: () => void;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search salons, services...",
  editable = true,
  onPress,
}: SearchBarProps) {
  const colors = useColors();

  const s = StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.gray50,
      borderRadius: 12,
      height: 44,
      paddingHorizontal: 14,
      gap: 10,
    },
    input: {
      flex: 1,
      fontSize: 14,
      fontFamily: "Poppins_400Regular",
      color: colors.gray800,
      paddingVertical: 0,
    },
  });

  const content = (
    <View style={s.container}>
      <Ionicons name="search-outline" size={18} color={colors.gray400} />
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.gray400}
        editable={editable}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText("")} activeOpacity={0.7}>
          <Ionicons name="close-circle" size={18} color={colors.gray400} />
        </TouchableOpacity>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}
