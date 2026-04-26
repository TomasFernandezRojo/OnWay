import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";

type Rol = "viajero" | "remitente" | null;

export default function Registro() {
  const router = useRouter();
  const [rol, setRol] = useState<Rol>(null);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [dni, setDni] = useState("");

  const puedeAvanzar = rol && nombre.trim() && telefono.trim().length >= 8 && dni.trim().length >= 7;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>Crear cuenta</Text>
        <Text style={styles.subtitulo}>¿Cómo vas a usar OnWay?</Text>

        <View style={styles.roles}>
          <TouchableOpacity
            style={[styles.rolCard, rol === "viajero" && styles.rolCardActivo]}
            onPress={() => setRol("viajero")}
          >
            <Text style={styles.rolEmoji}>🚆</Text>
            <Text style={[styles.rolTitulo, rol === "viajero" && styles.rolTituloActivo]}>
              Soy viajero
            </Text>
            <Text style={styles.rolDesc}>
              Hago trayectos frecuentes y quiero ganar plata llevando paquetes de paso
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rolCard, rol === "remitente" && styles.rolCardActivo]}
            onPress={() => setRol("remitente")}
          >
            <Text style={styles.rolEmoji}>📦</Text>
            <Text style={[styles.rolTitulo, rol === "remitente" && styles.rolTituloActivo]}>
              Quiero enviar
            </Text>
            <Text style={styles.rolDesc}>
              Necesito mandar algo y busco un viajero que lo lleve
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Juan Pérez"
            value={nombre}
            onChangeText={setNombre}
            autoCapitalize="words"
          />

          <Text style={styles.label}>Teléfono (WhatsApp)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: 1123456789"
            value={telefono}
            onChangeText={setTelefono}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>DNI</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: 40123456"
            value={dni}
            onChangeText={setDni}
            keyboardType="numeric"
            maxLength={8}
          />
        </View>

        <TouchableOpacity
          style={[styles.btn, !puedeAvanzar && styles.btnDisabled]}
          disabled={!puedeAvanzar}
          onPress={() => {
            if (rol === "viajero") {
              router.push("/(viajero)/mi-ruta");
            } else {
              router.push("/(auth)/verificacion");
            }
          }}
        >
          <Text style={styles.btnText}>Continuar →</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 28, paddingBottom: 48 },
  titulo: { fontSize: 30, fontWeight: "800", color: "#0A0A0A", marginTop: 20 },
  subtitulo: { fontSize: 16, color: "#666", marginTop: 6, marginBottom: 24 },
  roles: { flexDirection: "row", gap: 12, marginBottom: 28 },
  rolCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#E5E5E5",
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  rolCardActivo: { borderColor: "#0066FF", backgroundColor: "#F0F5FF" },
  rolEmoji: { fontSize: 28 },
  rolTitulo: { fontSize: 15, fontWeight: "700", color: "#0A0A0A" },
  rolTituloActivo: { color: "#0066FF" },
  rolDesc: { fontSize: 12, color: "#888", lineHeight: 16 },
  form: { gap: 16, marginBottom: 32 },
  label: { fontSize: 14, fontWeight: "600", color: "#0A0A0A", marginBottom: -8 },
  input: {
    borderWidth: 1.5,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#0A0A0A",
  },
  btn: {
    backgroundColor: "#0066FF",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  btnDisabled: { backgroundColor: "#C5D5F5" },
  btnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
