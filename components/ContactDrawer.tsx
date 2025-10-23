import React from 'react';

interface ContactDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ContactDrawer: React.FC<ContactDrawerProps> = ({ isOpen, onClose }) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-60 z-50 transition-opacity duration-300 dark:bg-opacity-80 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      ></div>
      <div
        id="contact-drawer"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out dark:bg-slate-800 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-info-title"
      >
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 id="contact-info-title" className="text-xl font-bold text-slate-800 dark:text-slate-100">
              Informations Pratiques
            </h2>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-800 p-1 rounded-full hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700"
              aria-label="Fermer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="overflow-y-auto p-6 flex-grow">
            <div className="text-slate-700 dark:text-slate-300 space-y-6">
              <div>
                <h3 className="font-bold text-lg text-rose-600 dark:text-rose-400 border-b-2 border-rose-200 dark:border-rose-800 pb-2 mb-3">CSE (Bâtiment 166)</h3>
                <p><span className="font-semibold">Horaires :</span> Lundi au Jeudi : 08h30-12h00 et 13h00-16h30</p>
                <p><span className="font-semibold"></span>Vendredi : 08h00-12h00</p>
                <p className="mt-2 font-semibold">Accueil CSE et Centre de Vacances Excenevex</p>
                <p>Tel : 03 22 64 17 44 / 06 36 09 57 84</p>
                <p>Mail : csemeaulte.excenevex@orange.fr</p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-rose-600 dark:text-rose-400 border-b-2 border-rose-200 dark:border-rose-800 pb-2 mb-3">Médiathèque</h3>
                <p><span className="font-semibold">Horaires :</span> Lundi au Jeudi : 09:00-16h30</p>
                <p><span className="font-semibold"></span>Vendredi : 08h00-12h00</p>
                <p className="mt-2 font-semibold">Accueil Médiathèque</p>
                <p>Tel : 06 49 19 08 95</p>
                <p>Mail : csemeaulte.mediathèque@orange.fr ou csemeaulte.bat166@orange.fr</p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-rose-600 dark:text-rose-400 border-b-2 border-rose-200 dark:border-rose-800 pb-2 mb-3">Locations, Voyages</h3>
                <p>Tel : 06 36 08 32 03</p>
                <p>Mail : csemeaulte.voyages@orange.fr</p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-rose-600 dark:text-rose-400 border-b-2 border-rose-200 dark:border-rose-800 pb-2 mb-3">Comptabilité</h3>
                <p>Tel : 03 22 64 35 48</p>
                <p>Mail : cc.meaulte@orange.fr</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactDrawer;