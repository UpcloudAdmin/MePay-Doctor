import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppCommonDataProvider } from '../../navigation/AppCommonDataProvider';
import { fonts } from '../../utils/fonts';
import { textScale } from '../../utils/responsiveStyle';

const ThemeToggle = ({ style }) => {
  const { themeMode, changeTheme, getColors } = useAppCommonDataProvider();
  const colors = getColors();

  const themeOptions = [
    { key: 'light', label: 'Light', icon: '☀️' },
    { key: 'dark', label: 'Dark', icon: '🌙' },
    { key: 'system', label: 'Auto', icon: '🔄' },
  ];

  const handleThemeChange = mode => {
    changeTheme(mode);
  };

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.label, { color: colors.text }]}>Theme</Text>
      <View style={styles.optionsContainer}>
        {themeOptions.map(option => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.optionButton,
              {
                backgroundColor:
                  themeMode === option.key ? colors.primary : colors.surface,
                borderColor:
                  themeMode === option.key ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleThemeChange(option.key)}
          >
            <Text style={styles.optionIcon}>{option.icon}</Text>
            <Text
              style={[
                styles.optionText,
                {
                  color: themeMode === option.key ? colors.white : colors.text,
                },
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: textScale(16),
    fontFamily: fonts.SF_BoldItalic,
    fontWeight: '500',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  optionIcon: {
    fontSize: textScale(16),
  },
  optionText: {
    fontSize: textScale(14),
    fontFamily: fonts.SF_BoldItalic,
    fontWeight: '500',
  },
});

export default ThemeToggle;
