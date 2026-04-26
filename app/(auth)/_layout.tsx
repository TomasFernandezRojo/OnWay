import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="bienvenida" />
      <Stack.Screen name="registro" />
      <Stack.Screen name="verificacion" />
    </Stack>
  );
}
