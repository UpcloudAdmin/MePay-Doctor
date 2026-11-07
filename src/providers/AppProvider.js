import React from 'react';
import { ThemeProvider } from './ThemeProvider';
import { LocalizationProvider } from './LocalizationProvider';

export const AppProvider = ({ children }) => {
  return (
    <ThemeProvider>
      <LocalizationProvider>{children}</LocalizationProvider>
    </ThemeProvider>
  );
};
