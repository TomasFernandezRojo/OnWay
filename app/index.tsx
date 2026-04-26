import { Redirect } from "expo-router";

export default function Index() {
  // TODO: check session from Supabase, redirect accordingly
  return <Redirect href="/(auth)/bienvenida" />;
}
