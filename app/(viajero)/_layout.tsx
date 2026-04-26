import { Stack } from "expo-router";

export default function ViajeroLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="mi-ruta" />
      <Stack.Screen name="home" />
      <Stack.Screen name="paquete-detalle" />
      <Stack.Screen name="viaje-activo" />
    </Stack>
  );
}
