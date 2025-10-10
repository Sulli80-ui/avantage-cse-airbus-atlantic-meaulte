import React, { useState } from 'react';

declare global {
    interface Window {
        imageCompression: any;
    }
}

interface FlyerFormProps {
  onSubmit: (data: { imageUrl: string; altText: string }) => void;
  onCancel: () => void;
}

const FlyerForm: React.FC<FlyerFormProps> = ({ onSubmit, onCancel }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [altText, setAltText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (imageFile && altText.trim() && !isSubmitting) {
      setIsSubmitting(true);
      
      const options = {
        maxSizeMB: 0.5, // Max size 500KB
        maxWidthOrHeight: 1280,
        useWebWorker: true,
      };

      try {
        const compressedFile = await window.imageCompression(imageFile, options);
        const reader = new FileReader();
        reader.onloadend = () => {
          onSubmit({ imageUrl: reader.result as string, altText });
        };
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Image compression failed, falling back to original file.', error);
        alert("La compression de l'image a échoué. Tentative d'envoi du fichier original, mais celui-ci est peut-être trop volumineux.");
        const reader = new FileReader();
        reader.onloadend = () => {
          onSubmit({ imageUrl: reader.result as string, altText });
        };
        reader.readAsDataURL(imageFile);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-slate-800 dark:text-slate-100">Ajouter un flyer d'actualité</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 text-sm font-bold mb-2" htmlFor="imageFile">
              Fichier de l'image du flyer
            </label>
            <input
              id="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-500 dark:text-slate-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-rose-50 file:text-rose-700
                dark:file:bg-rose-900/40 dark:file:text-rose-300
                hover:file:bg-rose-100 dark:hover:file:bg-rose-900/60"
              required
            />
          </div>
          {previewUrl && (
            <div className="mt-4">
                <p className="text-slate-700 dark:text-slate-300 text-sm font-bold mb-2">Aperçu :</p>
                <img src={previewUrl} alt="Aperçu du flyer" className="rounded-lg max-h-40 mx-auto" />
            </div>
          )}
          <div>
            <label className="block text-slate-700 dark:text-slate-300 text-sm font-bold mb-2" htmlFor="altText">
              Texte alternatif (description pour l'accessibilité)
            </label>
            <input
              id="altText"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Ex: Flyer pour le voyage en Corse"
              className="shadow-inner appearance-none border rounded w-full py-2 px-3 text-slate-700 dark:text-slate-200 leading-tight focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white/50 dark:bg-slate-700/50 border-slate-300 dark:border-slate-600"
              required
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              type="submit"
              disabled={!imageFile || !altText.trim() || isSubmitting}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors duration-200 disabled:bg-rose-300 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Chargement...' : 'Ajouter'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="inline-block align-baseline font-bold text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FlyerForm;