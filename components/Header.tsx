import React from 'react';
import { MailIcon, SunIcon, MoonIcon } from './icons';

interface HeaderProps {
  onAdminClick: () => void;
  isAdmin: boolean;
  onLogout: () => void;
  onContactClick: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAdminClick, isAdmin, onLogout, onContactClick, theme, toggleTheme }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-40 border-b border-slate-200/80 dark:bg-slate-900/80 dark:border-slate-700/80">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Avantages CSE</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Airbus Atlantic Méaulte</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-75 transition duration-200"
            aria-label="Changer de thème"
          >
            {theme === 'light' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
          </button>
          <button
            onClick={onContactClick}
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-75 transition duration-200"
            aria-label="Afficher les informations de contact"
          >
            <MailIcon className="h-6 w-6" />
          </button>
          {isAdmin ? (
            <button
              onClick={onLogout}
              className="bg-slate-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75 transition duration-200"
            >
              Déconnexion
            </button>
          ) : (
            <button
              onClick={onAdminClick}
              className="bg-slate-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75 transition duration-200"
            >
              Admin
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;