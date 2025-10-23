import React, { useState } from 'react';
import PrivacyPolicy from './PrivacyPolicy';

const Footer: React.FC = () => {
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  return (
    <>
      <footer className="bg-slate-100 shadow-inner mt-10 border-t border-slate-200/80 dark:bg-slate-800/50 dark:border-slate-700/80">
        <div className="container mx-auto px-4 py-4 flex justify-center items-center">
          <button
            onClick={() => setIsPrivacyModalOpen(true)}
            className="text-sm text-slate-600 hover:text-slate-800 hover:underline focus:outline-none focus:ring-2 focus:ring-sky-500 rounded dark:text-slate-400 dark:hover:text-slate-200"
          >
            Politique de confidentialité
          </button>
        </div>
      </footer>

      <PrivacyPolicy 
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </>
  );
};

export default Footer;