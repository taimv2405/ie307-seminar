import { Link, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

const demos: { href: Href; title: string }[] = [
  { href: "/rendering", title: "Rendering" },
  { href: "/fps", title: "FPS" },
  { href: "/memory", title: "Memory" },
  { href: "/runtime", title: "Runtime" },
];

export default function Index() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {demos.map((demo) => (
        <Link key={demo.title} href={demo.href} asChild>
          <Pressable style={styles.card} accessibilityRole="button">
            <Text style={styles.title}>{demo.title}</Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F4F6" },
  content: { padding: 16, gap: 12 },
  card: { padding: 16, borderRadius: 12, backgroundColor: "#FFFFFF" },
  title: { fontSize: 18, fontWeight: "600", color: "#111827" },
});
