import React, { createContext, useContext, ReactNode } from 'react';
import { colors } from './colors';
import { typography } from './typography';

type Theme = {
  colors: typeof colors;
  typography: typeof typography;
}

const ThemeContext = createContext<Theme>({ colors, typography });

type Props = {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: Props) => {
  const value: Theme = { colors, typography };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;
