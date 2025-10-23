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
        <div 
          className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 dark:bg-opacity-80"
          onClick={() => setIsPrivacyModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-policy-title"
        >
          <div 
            className="bg-slate-50 p-6 sm:p-8 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 id="privacy-policy-title" className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Politique de confidentialité
              </h2>
              <button
                onClick={() => setIsPrivacyModalOpen(false)}
                className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                aria-label="Fermer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="prose prose-slate max-w-none text-slate-700 space-y-3 dark:text-slate-300">
              <p>Cette application est produite par la CGT Airbus Atlantic Méaulte et est destinée à recenser les offres et partenariats proposés par le CSE Airbus Atlantic Méaulte à titre informatif.</p>
              <p>La CGT n'est pas responsable des offres présentées. Pour toute question concernant une offre, veuillez contacter directement le CSE.</p>
              <p>Aucune donnée personnelle n’est collectée, stockée ou partagée via cette application. La fonctionnalité "Favoris" est stockée uniquement sur votre appareil et n'est jamais transmise.</p>
              <p>Aucun système de suivi, d’inscription ou de géolocalisation n’est utilisé.</p>
              <p>Les liens externes renvoient vers des sites tiers, dont la responsabilité relève de leurs éditeurs respectifs.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;