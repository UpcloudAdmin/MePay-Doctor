import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import { AppStorage } from '../utils/mmkvStorage';
import { appColors } from '../utils/appColors';

const ThemeContext = createContext();

// Enhanced theme colors with dark mode support
const themeColors = {
  light: {
    primary: appColors.orange,
    secondary: appColors.blue,
    background: appColors.white,
    surface: appColors.lightGray,
    text: appColors.black,
    textSecondary: appColors.darkGray,
    border: appColors.gray,
    success: appColors.green,
    error: appColors.lightRed,
    warning: appColors.calYellow,
    info: appColors.blue,
    disabled: appColors.gray,
    placeholder: appColors.googleTextColor,
    card: appColors.white,
    shadow: 'rgba(0, 0, 0, 0.1)',
    purple: appColors.purple,
  },
  dark: {
    primary: appColors.orange,
    secondary: appColors.lightBlue,
    background: appColors.black,
    surface: appColors.darkGray,
    text: appColors.white,
    textSecondary: appColors.gray,
    border: appColors.darkGray,
    success: appColors.green,
    error: appColors.lightRed,
    warning: appColors.calYellow,
    info: appColors.lightBlue,
    disabled: appColors.darkGray,
    placeholder: appColors.gray,
    card: appColors.darkGray,
    shadow: 'rgba(255, 255, 255, 0.1)',
    purple: appColors.purple,
  },
};

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState('light'); // Default to light mode
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme on app start
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const savedTheme = await AppStorage.getAppTheme();
      if (savedTheme) {
        setThemeMode(savedTheme);
      } else {
        setThemeMode('light');
      }
    } catch (error) {
      console.error('Error loading saved theme:', error);
      setThemeMode('light');
    } finally {
      setIsLoading(false);
    }
  };

  const changeTheme = async mode => {
    try {
      setThemeMode(mode);
      await AppStorage.setAppTheme(mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const toggleTheme = () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    changeTheme(newMode);
  };

  const getCurrentTheme = () => {
    if (themeMode === 'system') {
      const systemTheme = Appearance.getColorScheme();
      return systemTheme === 'dark' ? 'dark' : 'light';
    }
    return themeMode;
  };

  const getColors = () => {
    const currentTheme = getCurrentTheme();
    return themeColors[currentTheme];
  };

  const getThemeInfo = () => {
    return {
      mode: themeMode,
      current: getCurrentTheme(),
      colors: getColors(),
      isDark: getCurrentTheme() === 'dark',
    };
  };

  const value = {
    themeMode,
    changeTheme,
    toggleTheme,
    getCurrentTheme,
    getColors,
    getThemeInfo,
    isLoading,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
