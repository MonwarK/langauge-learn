import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowRight } from "lucide-react-native";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { PageDots } from "@/components/ui/PageDots";
import { colors } from "@/constants/colors";
import { images } from "@/constants/images";

export default function Onboarding() {
  const handleStart = () => router.push("/sign-up");
  const handleLogIn = () => router.push("/sign-in");

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text className="font-inter-bold text-[32px] tracking-tight text-primary">
            LingoLearn
          </Text>
          <Text className="mt-2 font-inter text-[13px] text-muted">
            A few minutes a day. A whole new world.
          </Text>

          <Image
            source={images.conversation}
            resizeMode="cover"
            className="mt-10 w-full rounded-[28px]"
          />

          <Text className="mt-7 font-inter-bold text-[34px] leading-[44px] tracking-tight text-ink">
            Small lessons.{"\n"}Big connections.
          </Text>
          <Text className="mt-3 font-inter text-base leading-6 text-muted">
            Learn a new language, find your people, and make the world feel a
            little smaller.
          </Text>
        </View>

        <View className="mt-12">
          <Button
            title="Start learning"
            size="lg"
            onPress={handleStart}
            icon={
              <ArrowRight size={18} color={colors.white} strokeWidth={2.25} />
            }
          />

          <Pressable
            onPress={handleLogIn}
            className="mt-5 items-center py-1 active:opacity-60"
          >
            <Text className="font-inter-semibold text-[15px] text-ink">
              Already learning? Log in
            </Text>
          </Pressable>

          <View className="mt-7">
            <PageDots total={2} activeIndex={0} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
});
