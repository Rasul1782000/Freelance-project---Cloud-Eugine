import React from "react";
import { View } from "react-native";
import { Icon } from "./Icon";

interface StarRatingProps {
  rating: number;
  size?: number;
  maxStars?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  size = 14,
  maxStars = 5,
}) => {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {Array.from({ length: maxStars }, (_, i) => {
        const fill = i < Math.floor(rating) ? "#F59E0B" : "#E5E7EB";
        return (
          <Icon
            key={i}
            name="Star"
            size={size}
            color={fill}
          />
        );
      })}
    </View>
  );
};
