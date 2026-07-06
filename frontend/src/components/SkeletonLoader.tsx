import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

const SkeletonBlock: React.FC<{
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}> = ({ width = "100%", height = 16, borderRadius = 8, style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: "#E5E7EB",
          opacity,
        },
        style,
      ]}
    />
  );
};

export const CardSkeleton: React.FC = () => (
  <View
    style={{
      backgroundColor: "#FFFFFF",
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: "#E5E7EB",
    }}
  >
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <SkeletonBlock width={48} height={48} borderRadius={24} />
      <View style={{ flex: 1, gap: 8 }}>
        <SkeletonBlock width="60%" height={14} />
        <SkeletonBlock width="40%" height={12} />
      </View>
    </View>
  </View>
);

export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <View>
    {Array.from({ length: count }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </View>
);

export const StatsGridSkeleton: React.FC = () => (
  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, paddingHorizontal: 24, marginBottom: 24 }}>
    {Array.from({ length: 4 }).map((_, i) => (
      <View key={i} style={{ width: "47%", backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16, borderWidth: 1, borderColor: "#E5E7EB" }}>
        <SkeletonBlock width={36} height={36} borderRadius={12} style={{ marginBottom: 8 }} />
        <SkeletonBlock width="50%" height={12} style={{ marginBottom: 4 }} />
        <SkeletonBlock width="70%" height={20} />
      </View>
    ))}
  </View>
);

export default SkeletonBlock;
