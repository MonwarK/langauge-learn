import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PersonRow } from "@/components/friends/PersonRow";
import { SectionHeader } from "@/components/friends/SectionHeader";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { PillButton } from "@/components/ui/PillButton";
import { TextField } from "@/components/ui/TextField";
import { colors } from "@/constants/colors";
import { getOtherPerson, useFriendsStore } from "@/store/friendsStore";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";
import type { Friendship, PublicProfile } from "@/types/friend";

const MIN_SEARCH_LENGTH = 2;

// Search people, answer friend requests and manage your friends.
export default function AddFriends() {
  const userId = useProfileStore((state) => state.profile?.id) ?? "";
  const languages = useLearnStore((state) => state.languages);
  const friendships = useFriendsStore((state) => state.friendships);
  const searchProfiles = useFriendsStore((state) => state.searchProfiles);
  const sendRequest = useFriendsStore((state) => state.sendRequest);
  const acceptRequest = useFriendsStore((state) => state.acceptRequest);
  const removeFriendship = useFriendsStore((state) => state.removeFriendship);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  /** The person whose button was just pressed (disables their buttons). */
  const [busyId, setBusyId] = useState<string | null>(null);

  const isSearchActive = query.trim().length >= MIN_SEARCH_LENGTH;

  const received = friendships.filter(
    (item) => item.status === "pending" && item.addressee_id === userId,
  );
  const sent = friendships.filter(
    (item) => item.status === "pending" && item.requester_id === userId,
  );
  const accepted = friendships.filter((item) => item.status === "accepted");

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setIsSearching(text.trim().length >= MIN_SEARCH_LENGTH);
  };

  // Search 300ms after the user stops typing.
  useEffect(() => {
    if (!isSearchActive || !userId) return;

    const timer = setTimeout(async () => {
      try {
        setResults(await searchProfiles(query, userId));
      } catch (error) {
        console.warn("Failed to search people:", error);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, isSearchActive, userId, searchProfiles]);

  const getLanguageName = (languageId: string | null) =>
    languages.find((language) => language.id === languageId)?.name ?? "";

  const getName = (person: PublicProfile) => person.display_name ?? "Learner";

  // Runs a friendship action, showing an alert if it fails.
  const runAction = async (personId: string, action: () => Promise<void>) => {
    setBusyId(personId);
    try {
      await action();
    } catch (error) {
      console.warn("Friend action failed:", error);
      Alert.alert("Something went wrong", "Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmRemove = (friendship: Friendship) => {
    const person = getOtherPerson(friendship, userId);
    Alert.alert(`Remove ${getName(person)}?`, "You'll stop seeing their activity.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () =>
          runAction(person.id, () => removeFriendship(friendship.id)),
      },
    ]);
  };

  const handleInvite = () => {
    Share.share({
      message: "Learn a new language with me on Lingo Learn! 🎉",
    });
  };

  // The buttons for a person depend on your friendship with them.
  const renderActions = (person: PublicProfile) => {
    const friendship = friendships.find(
      (item) => getOtherPerson(item, userId).id === person.id,
    );
    const isBusy = busyId === person.id;

    if (!friendship) {
      return (
        <PillButton
          title="Add"
          disabled={isBusy}
          onPress={() => runAction(person.id, () => sendRequest(person.id))}
        />
      );
    }

    if (friendship.status === "accepted") {
      return (
        <PillButton
          title="Friends"
          variant="secondary"
          disabled={isBusy}
          onPress={() => confirmRemove(friendship)}
        />
      );
    }

    if (friendship.requester_id === userId) {
      return (
        <PillButton
          title="Cancel"
          variant="secondary"
          disabled={isBusy}
          onPress={() =>
            runAction(person.id, () => removeFriendship(friendship.id))
          }
        />
      );
    }

    return (
      <>
        <PillButton
          title="Decline"
          variant="secondary"
          disabled={isBusy}
          onPress={() =>
            runAction(person.id, () => removeFriendship(friendship.id))
          }
        />
        <PillButton
          title="Accept"
          disabled={isBusy}
          onPress={() =>
            runAction(person.id, () => acceptRequest(friendship.id))
          }
        />
      </>
    );
  };

  const renderPeople = (people: PublicProfile[]) => (
    <View className="mt-2 rounded-2xl bg-white px-4 py-1">
      {people.map((person, index) => (
        <PersonRow
          key={person.id}
          name={getName(person)}
          language={getLanguageName(person.current_language_id)}
          avatarUrl={person.avatar_url}
          actions={renderActions(person)}
          showDivider={index > 0}
        />
      ))}
    </View>
  );

  const toPeople = (items: Friendship[]) =>
    items.map((item) => getOtherPerson(item, userId));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BackButton />

        <Text className="mt-[18px] font-inter-bold text-[30px] leading-9 text-ink">
          Add friends
        </Text>
        <Text className="mt-1.5 font-inter text-[15px] leading-5 text-muted">
          Find people by name and learn together.
        </Text>

        <View className="mt-7">
          <TextField
            label="Search by name"
            placeholder="e.g. Maya"
            value={query}
            onChangeText={handleQueryChange}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>

        {isSearchActive ? (
          <View className="mt-6">
            <SectionHeader
              title="Results"
              pillLabel={isSearching ? "Searching…" : `${results.length} found`}
            />
            {results.length > 0 ? (
              renderPeople(results)
            ) : !isSearching ? (
              <Text className="mt-3 font-inter text-sm text-muted">
                No one found. Try another name or invite them below.
              </Text>
            ) : null}
          </View>
        ) : (
          <>
            {received.length > 0 && (
              <View className="mt-6">
                <SectionHeader
                  title="Friend requests"
                  pillLabel={`${received.length} new`}
                />
                {renderPeople(toPeople(received))}
              </View>
            )}

            {sent.length > 0 && (
              <View className="mt-6">
                <SectionHeader title="Sent" pillLabel={`${sent.length} pending`} />
                {renderPeople(toPeople(sent))}
              </View>
            )}

            <View className="mt-6">
              <SectionHeader
                title="Your friends"
                pillLabel={`${accepted.length} friends`}
              />
              {accepted.length > 0 ? (
                renderPeople(toPeople(accepted))
              ) : (
                <Text className="mt-3 font-inter text-sm text-muted">
                  No friends yet. Search for someone above to send a request.
                </Text>
              )}
            </View>
          </>
        )}

        <View className="mt-8">
          <Button
            title="Invite with a link"
            variant="secondary"
            onPress={handleInvite}
          />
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
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
});
