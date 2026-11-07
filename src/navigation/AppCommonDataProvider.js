import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import { AppStorage } from '../utils/mmkvStorage';
import { appColors } from '../utils/appColors';
import { getTimeBasedHeaderColor } from '../utils/timeColorHelper';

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
  justDark: {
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

export const AppContext = createContext({
  colorScheme: 'dark',
  setColorScheme: null,
  themeMode: 'dark',
  changeTheme: null,
  getColors: null,
  getCurrentTheme: null,
  headerColor: appColors.brown,
  special: [],
  setSpecial: null,
  college: { deg: '', college: '', passingYear: '' },
  setCollege: null,
  memberShip: [],
  setMembership: null,
  clinicServices: null,
  setClinicServices: null,
  clinicIssues: null,
  setClinicIssues: null,
});

export const AppCommonDataProvider = ({ children }) => {
  // Default to Light Mode across the application
  const [colorScheme, setColorScheme] = useState('light');
  const [themeMode, setThemeMode] = useState('light');
  const [headerColor, setHeaderColor] = useState(getTimeBasedHeaderColor());
  const [special, setSpecial] = useState([]);
  const [college, setCollege] = useState({
    deg: '',
    college: '',
    passingYear: '',
  });
  const [memberShip, setMembership] = useState([]);
  const [clinicServices, setClinicServices] = useState(null);
  const [clinicIssues, setClinicIssues] = useState(null);

  // Dynamically update time-based header color every minute
  useEffect(() => {
    setHeaderColor(getTimeBasedHeaderColor());
    const interval = setInterval(() => {
      setHeaderColor(getTimeBasedHeaderColor());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Load saved theme on app start (defaults to light if not set)
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const savedTheme = await AppStorage.getAppTheme();
      if (savedTheme) {
        setThemeMode(savedTheme);
        setColorScheme(savedTheme);
      } else {
        setThemeMode('light');
        setColorScheme('light');
      }
    } catch (error) {
      console.error('Error loading saved theme:', error);
      setThemeMode('light');
      setColorScheme('light');
    }
  };

  const changeTheme = async mode => {
    try {
      setThemeMode(mode);
      setColorScheme(mode);
      await AppStorage.setAppTheme(mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const getCurrentTheme = () => {
    if (themeMode === 'system') {
      const systemTheme = Appearance.getColorScheme();
      return systemTheme === 'light' ? 'light' : 'dark';
    }
    return themeMode || 'dark';
  };

  const getColors = () => {
    const currentTheme = getCurrentTheme();
    return themeColors[currentTheme] || themeColors.dark;
  };

  useEffect(() => {
    const listener = preferences => {
      if (themeMode === 'system') {
        const newColorScheme = preferences.colorScheme || 'dark';
        setColorScheme(newColorScheme);
      }
    };

    const subscription = Appearance.addChangeListener(listener);

    return () => subscription?.remove();
  }, [themeMode]);

  const contextValue = React.useMemo(
    () => ({
      colorScheme,
      setColorScheme,
      themeMode,
      changeTheme,
      getColors,
      getCurrentTheme,
      headerColor,
      special,
      setSpecial,
      college,
      setCollege,
      setMembership,
      memberShip,
      setClinicServices,
      clinicServices,
      setClinicIssues,
      clinicIssues,
    }),
    [
      colorScheme,
      themeMode,
      headerColor,
      special,
      college,
      memberShip,
      clinicServices,
      clinicIssues,
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppCommonDataProvider = () => useContext(AppContext);
