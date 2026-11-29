import React from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

interface IPInputProps {
  value: string;
  onChange: (ip: string) => void;
  placeholder?: string;
  label?: string;
}

/**
 * IP input with auto-completed first 3 octets (192.168.1.___).
 * The fourth octet is editable.
 * User can tap backspace on first octet to edit all fields manually.
 */
export function IPInput({
  value,
  onChange,
  placeholder = "100",
  label = "IP del servidor",
}: IPInputProps) {
  // Parse IP from value (e.g., "192.168.1.100" → ["192", "168", "1", "100"])
  const parseIP = (ip: string): string[] => {
    const parts = ip.replace(/https?:\/\//, "").split(":")[0].split(".");
    return [
      parts[0] ?? "192",
      parts[1] ?? "168",
      parts[2] ?? "1",
      parts[3] ?? "",
    ];
  };

  const parts = parseIP(value);
  const [octet1, setOctet1] = React.useState(parts[0]);
  const [octet2, setOctet2] = React.useState(parts[1]);
  const [octet3, setOctet3] = React.useState(parts[2]);
  const [octet4, setOctet4] = React.useState(parts[3]);
  const [editMode, setEditMode] = React.useState(
    parts[0] !== "192" || parts[1] !== "168" || parts[2] !== "1",
  );

  const octet2Ref = React.useRef<TextInput>(null);
  const octet3Ref = React.useRef<TextInput>(null);
  const octet4Ref = React.useRef<TextInput>(null);

  const emitChange = (o1: string, o2: string, o3: string, o4: string) => {
    if (o1 && o2 && o3 && o4) {
      onChange(`${o1}.${o2}.${o3}.${o4}`);
    }
  };

  const handleOctet1Change = (text: string) => {
    // If user clears the first octet, enter manual mode
    if (text === "") {
      setEditMode(true);
      setOctet1("");
      return;
    }
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, 3);
    setOctet1(cleaned);
    if (cleaned.length === 3) {
      octet2Ref.current?.focus();
    }
    emitChange(cleaned, octet2, octet3, octet4);
  };

  const handleOctet2Change = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, 3);
    setOctet2(cleaned);
    if (cleaned.length === 3) {
      octet3Ref.current?.focus();
    }
    emitChange(octet1, cleaned, octet3, octet4);
  };

  const handleOctet3Change = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, 3);
    setOctet3(cleaned);
    if (cleaned.length === 3) {
      octet4Ref.current?.focus();
    }
    emitChange(octet1, octet2, cleaned, octet4);
  };

  const handleOctet4Change = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, 3);
    setOctet4(cleaned);
    emitChange(octet1, octet2, octet3, cleaned);
  };

  const toggleEditMode = () => {
    if (editMode) {
      // Reset to defaults
      setOctet1("192");
      setOctet2("168");
      setOctet3("1");
      setOctet4("");
      setEditMode(false);
      emitChange("192", "168", "1", octet4);
    } else {
      setEditMode(true);
    }
  };

  const renderOctet = (
    value: string,
    onChange: (text: string) => void,
    isDefault: boolean,
    ref?: React.RefObject<TextInput>,
    nextRef?: React.RefObject<TextInput>,
    isLast = false,
  ) => (
    <View style={styles.octetContainer}>
      <TextInput
        ref={ref}
        style={[
          styles.octet,
          !isDefault && styles.octetEditable,
          isLast && styles.octetLast,
        ]}
        value={value}
        onChangeText={onChange}
        keyboardType="numeric"
        maxLength={3}
        placeholder={isDefault ? "" : placeholder}
        placeholderTextColor="#9CA3AF"
        selectTextOnFocus
        onKeyPress={({ nativeEvent }) => {
          if (
            nativeEvent.key === "Backspace" &&
            value === "" &&
            !isLast &&
            nextRef
          ) {
            nextRef.current?.focus();
          }
        }}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity onPress={toggleEditMode} style={styles.editToggle}>
          <MaterialCommunityIcons
            name={editMode ? "lock-open" : "lock"}
            size={14}
            color="#6B7280"
          />
          <Text style={styles.editToggleText}>
            {editMode ? "Restablecer" : "Editar IP completa"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputRow}>
        {editMode ? (
          // Full edit mode — all 4 octets editable
          <>
            {renderOctet(octet1, handleOctet1Change, false, undefined, octet2Ref)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(octet2, handleOctet2Change, false, octet2Ref, octet3Ref)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(octet3, handleOctet3Change, false, octet3Ref, octet4Ref)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(
              octet4,
              handleOctet4Change,
              false,
              octet4Ref,
              undefined,
              true,
            )}
          </>
        ) : (
          // Auto-complete mode — first 3 read-only, 4th editable
          <>
            {renderOctet(octet1, handleOctet1Change, true)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(octet2, handleOctet2Change, true, octet2Ref, octet3Ref)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(octet3, handleOctet3Change, true, octet3Ref, octet4Ref)}
            <Text style={styles.dot}>.</Text>
            {renderOctet(
              octet4,
              handleOctet4Change,
              false,
              octet4Ref,
              undefined,
              true,
            )}
          </>
        )}
      </View>

      <Text style={styles.hint}>
        {editMode
          ? "Modo edición: todos los campos son editables"
          : "Primeros 3 campos prellenados. Toca candado para editar IP completa."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  editToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editToggleText: {
    fontSize: 12,
    color: "#6B7280",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  octetContainer: {
    flex: 1,
  },
  octet: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
  },
  octetEditable: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
    color: "#1E40AF",
  },
  octetLast: {
    flex: 1.2,
  },
  dot: {
    fontSize: 20,
    fontWeight: "700",
    color: "#9CA3AF",
    paddingHorizontal: 2,
  },
  hint: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },
});
