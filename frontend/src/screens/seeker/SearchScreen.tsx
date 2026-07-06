import React, { useState, useEffect } from "react";
import { FlatList, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { expertService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { StarRating } from "../../components/StarRating";
import { SearchBar } from "../../components/SearchBar";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { EmptyState } from "../../components/EmptyState";
import { ListSkeleton } from "../../components/SkeletonLoader";
import { colors } from "../../utils/theme";

const SearchScreen: React.FC<{ route?: any; navigation: any }> = ({ route, navigation }) => {
  const [query, setQuery] = useState("");
  const [experts, setExperts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("rating");
  const [hasSearched, setHasSearched] = useState(false);

  const search = async (q: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await expertService.search({ q, sortBy, limit: 50 });
      setExperts(res.data.data || []);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(""); }, [sortBy]);

  const sorts = [
    { key: "rating", label: "Top Rated" },
    { key: "responseTime", label: "Fast Response" },
    { key: "recent", label: "Recent" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8, gap: 12 }}>
          <Text style={{ fontSize: 24, color: colors.text }}>Search</Text>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={() => search(query)}
            placeholder="Search experts by name or skill..."
          />
        </View>

        <View style={{ flexDirection: "row", paddingHorizontal: 24, paddingVertical: 12, gap: 8 }}>
          {sorts.map((s) => (
            <Pressable
              key={s.key}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 9999,
                backgroundColor: sortBy === s.key ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: sortBy === s.key ? colors.primary : colors.border,
              }}
              onPress={() => setSortBy(s.key)}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: sortBy === s.key ? colors.textInverse : colors.textSecondary,
                }}
              >
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={{ paddingHorizontal: 24 }}>
            <ListSkeleton count={4} />
          </View>
        ) : (
          <FlatList
            data={experts}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ padding: 24, paddingTop: 8 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              hasSearched ? (
                <EmptyState
                  icon="Search"
                  title="No experts found"
                  subtitle="Try adjusting your search or filters"
                />
              ) : null
            }
            renderItem={({ item }) => (
              <Pressable
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                onPress={() =>
                  navigation.navigate("ExpertDetail", { expertId: item.expertProfileId })
                }
              >
                <Avatar name={item.name} uri={item.avatar} size="lg" />
                <View style={{ flex: 1, marginLeft: 12, gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>
                    {item.name}
                  </Text>
                  {item.company && (
                    <Text style={{ fontSize: 14, color: colors.textSecondary }}>{item.company}</Text>
                  )}
                  {item.bio && (
                    <Text style={{ fontSize: 14, color: colors.textTertiary, numberOfLines: 2 }}>
                      {item.bio}
                    </Text>
                  )}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <StarRating rating={item.rating} size={10} />
                    <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                      {item.rating.toFixed(1)} ({item.totalReviews})
                    </Text>
                    {item.responseTime > 0 && (
                      <Text style={{ fontSize: 12, color: colors.textTertiary }}>
                        · {item.responseTime}h response
                      </Text>
                    )}
                  </View>
                </View>
                <Icon name="ChevronRight" size={20} color={colors.textTertiary} />
              </Pressable>
            )}
          />
        )}
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default SearchScreen;
