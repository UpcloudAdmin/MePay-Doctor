import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("default"); // default, dark, light

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      if (prevTheme === "default") {
        return "dark";
      } else if (prevTheme === "dark") {
        return "light";
      } else {
        return "default";
      }
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
