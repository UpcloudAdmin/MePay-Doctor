import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const StarIcon = ({ size = 30, color = '#FFD700', emptyColor = '#E0E0E0', isHalf = false }) => {
  if (isHalf) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {/* Background empty star */}
        <Path
          d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
          fill={emptyColor}
        />
        {/* Filled left half */}
        <Path
          d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21L12 17.27V2z"
          fill={color}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        fill={color}
      />
    </Svg>
  );
};

const StarRating = ({
  maxStars = 5,
  rating = 0,
  selectedStar,
  disabled = false,
  starSize = 30,
  fullStarColor = '#FFD700',
  emptyStarColor = '#CCCCCC',
  containerStyle,
  starStyle,
}) => {
  const stars = [];

  for (let i = 1; i <= maxStars; i++) {
    const isFull = i <= rating;
    const isHalf = !isFull && i - 0.5 <= rating;
    const starColor = isFull || isHalf ? fullStarColor : emptyStarColor;

    stars.push(
      <TouchableOpacity
        key={i}
        activeOpacity={0.7}
        disabled={disabled}
        onPress={() => selectedStar && selectedStar(i)}
        style={[styles.star, starStyle]}
      >
        <StarIcon
          size={starSize}
          color={starColor}
          emptyColor={emptyStarColor}
          isHalf={isHalf}
        />
      </TouchableOpacity>
    );
  }

  return <View style={[styles.container, containerStyle]}>{stars}</View>;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    marginHorizontal: 4,
  },
});

export default StarRating;
