import React from 'react';

interface PrivacyPolicyProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Politique de Confidentialité
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-2xl leading-none"
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-6 space-y-6 text-slate-700 dark:text-slate-300">
          <section>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}
            </p>
            <p className="mb-3">
              Cette application a été créée par la <strong>CGT Airbus Atlantic Méaulte</strong> et 
              recense les offres et avantages proposés par le <strong>CSE d'Airbus Atlantic Méaulte</strong> 
              à titre informatif pour les salariés.
            </p>
            <p>
              Nous nous engageons à protéger votre vie privée et vos données personnelles. 
              Cette politique explique comment nous collectons, utilisons et protégons vos informations.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              1. Données Collectées
            </h3>
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">
                  1.1 Données de Géolocalisation
                </h4>
                <p>
                  Notre application peut collecter vos données de localisation géographique pour :
                </p>
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                  <li>Vous proposer des offres partenaires à proximité de votre position</li>
                  <li>Calculer et afficher la distance entre votre position et les commerces partenaires</li>
                  <li>Trier les offres par ordre de proximité</li>
                </ul>
                <p className="mt-2">
                  <strong>Consentement :</strong> La géolocalisation nécessite votre autorisation explicite. 
                  Vous pouvez la refuser ou la révoquer à tout moment dans les paramètres de votre navigateur.
                </p>
                <p className="mt-2">
                  <strong>Stockage :</strong> Vos coordonnées GPS ne sont jamais stockées sur nos serveurs. 
                  Elles sont uniquement utilisées temporairement dans votre navigateur pour calculer les distances.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">
                  1.2 Données de Navigation
                </h4>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Vos préférences de thème (mode clair/sombre)</li>
                  <li>Vos offres favorites (stockées localement sur votre appareil)</li>
                  <li>Votre historique de recherche (stocké localement)</li>
                </ul>
                <p className="mt-2">
                  Ces données sont stockées uniquement sur votre appareil (localStorage) et ne sont jamais 
                  transmises à nos serveurs.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">
                  1.3 Données Administrateurs
                </h4>
                <p>
                  Si vous êtes administrateur, nous collectons vos identifiants de connexion pour 
                  sécuriser l'accès au panneau d'administration.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              2. Utilisation des Données
            </h3>
            <p>Nous utilisons vos données uniquement pour :</p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Afficher les offres pertinentes en fonction de votre localisation</li>
              <li>Améliorer votre expérience utilisateur (favoris, préférences)</li>
              <li>Gérer l'accès administrateur sécurisé</li>
              <li>Assurer le fonctionnement technique de l'application</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              3. Protection des Données
            </h3>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Vos données de localisation ne sont jamais enregistrées sur nos serveurs</li>
              <li>Les calculs de distance sont effectués côté client (dans votre navigateur)</li>
              <li>Vos préférences et favoris restent sur votre appareil</li>
              <li>Les connexions sont sécurisées (HTTPS)</li>
              <li>Nous n'utilisons aucun tracker publicitaire tiers</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              4. Partage des Données
            </h3>
            <p>
              <strong>Nous ne vendons, ne louons et ne partageons jamais vos données personnelles 
              avec des tiers.</strong>
            </p>
            <p className="mt-2">
              Les seules données transmises à nos serveurs sont :
            </p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Les requêtes pour récupérer la liste des offres (sans identification personnelle)</li>
              <li>Les identifiants administrateurs (chiffrés)</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              5. Vos Droits
            </h3>
            <p>Conformément au RGPD, vous disposez des droits suivants :</p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-2">
              <li>
                <strong>Droit d'accès :</strong> Vous pouvez consulter les données que nous détenons 
                sur vous (très limitées dans notre cas)
              </li>
              <li>
                <strong>Droit de rectification :</strong> Vous pouvez corriger vos données 
              </li>
              <li>
                <strong>Droit à l'effacement :</strong> Vous pouvez supprimer vos données locales 
                en effaçant le cache de votre navigateur
              </li>
              <li>
                <strong>Droit d'opposition :</strong> Vous pouvez refuser la géolocalisation à 
                tout moment
              </li>
              <li>
                <strong>Droit à la portabilité :</strong> Vos données locales peuvent être exportées 
                depuis votre navigateur
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              6. Service de Géolocalisation Tiers
            </h3>
            <p>
              Pour le géocodage des adresses des partenaires, nous utilisons l'API gratuite 
              <strong> Nominatim d'OpenStreetMap</strong>. Les requêtes sont anonymes et ne contiennent 
              aucune donnée personnelle vous concernant.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              7. Cookies et Technologies Similaires
            </h3>
            <p>
              Notre application utilise le localStorage (stockage local) de votre navigateur pour :
            </p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Sauvegarder vos préférences de thème</li>
              <li>Mémoriser vos offres favorites</li>
              <li>Améliorer les performances (cache PWA)</li>
            </ul>
            <p className="mt-2">
              Ces données sont stockées uniquement sur votre appareil et peuvent être effacées à 
              tout moment depuis les paramètres de votre navigateur.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              8. Sécurité
            </h3>
            <p>
              Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour 
              protéger vos données contre tout accès non autorisé, modification, divulgation ou 
              destruction.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              9. Modifications de cette Politique
            </h3>
            <p>
              Nous pouvons mettre à jour cette politique de confidentialité. La date de dernière 
              mise à jour est indiquée en haut de cette page. Nous vous encourageons à consulter 
              régulièrement cette page.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100">
              10. Contact
            </h3>
            <p>
              Pour toute question concernant cette politique de confidentialité, vos données 
              personnelles, ou les offres présentées, vous pouvez contacter :
            </p>
            <p className="mt-3">
              <strong>CGT Airbus Atlantic Méaulte</strong><br />
              <em>(Créateur de l'application)</em><br />
              Site : Airbus Atlantic Méaulte<br />
              Email : Contactez via votre délégué CGT sur site
            </p>
            <p className="mt-3">
              <strong>CSE Airbus Atlantic Méaulte</strong><br />
              <em>(Fournisseur des offres et avantages)</em><br />
              Pour toute question concernant une offre spécifique, veuillez contacter directement le CSE.
            </p>
          </section>

          <section className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              ℹ️ Note Importante
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              Cette application a été créée par la <strong>CGT Airbus Atlantic Méaulte</strong> 
              et recense les offres et partenariats proposés par le <strong>CSE d'Airbus Atlantic Méaulte</strong> 
              à titre informatif.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              La CGT n'est pas responsable des offres présentées. Pour toute question concernant 
              une offre spécifique, veuillez contacter directement le CSE.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cette application est destinée exclusivement aux salariés d'Airbus Atlantic Méaulte 
              et membres de leur CSE. En utilisant cette application, vous acceptez cette politique 
              de confidentialité.
            </p>
          </section>
        </div>

        <div className="sticky bottom-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full bg-rose-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-rose-700 transition duration-200"
          >
            J'ai compris
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
