import { useState, useEffect, useCallback } from 'react';

type Theme = 'light' | 'dark';

// Fonction pour obtenir le thème initial avant le rendu
const getInitialTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  
  const storedTheme = window.localStorage.getItem('theme') as Theme | null;
  if (storedTheme) {
    return storedTheme;
  }
  
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
};

export const useTheme = (): [Theme, () => void] => {
  // Initialiser avec le thème sauvegardé pour éviter le flash
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Appliquer le thème au chargement et lors des changements
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Appliquer immédiatement le thème
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Sauvegarder dans localStorage
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, []);

  return [theme, toggleTheme];
};
