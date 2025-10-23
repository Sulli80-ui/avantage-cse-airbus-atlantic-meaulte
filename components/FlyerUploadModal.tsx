import React, { useState } from 'react';

interface FlyerUploadModalProps {
  onClose: () => void;
  onSubmit: (imageUrl: string, altText: string) => Promise<void>;
}

interface FlyerPreview {
  file: File;
  previewUrl: string;
  altText: string;
}

const FlyerUploadModal: React.FC<FlyerUploadModalProps> = ({ onClose, onSubmit }) => {
  const [flyers, setFlyers] = useState<FlyerPreview[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFlyers: FlyerPreview[] = [];
    let hasError = false;

    // Traiter chaque fichier sélectionné
    Array.from(files).forEach((file, index) => {
      // Vérifier le type de fichier
      if (!file.type.match(/^image\/(png|jpeg|jpg)$/)) {
        setError(`${file.name}: Seuls les fichiers PNG et JPEG sont acceptés`);
        hasError = true;
        return;
      }

      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name}: Le fichier est trop volumineux (max 5MB)`);
        hasError = true;
        return;
      }

      // Créer un aperçu pour chaque image
      const reader = new FileReader();
      reader.onloadend = () => {
        setFlyers(prev => [...prev, {
          file,
          previewUrl: reader.result as string,
          altText: `Flyer ${prev.length + 1}`
        }]);
      };
      reader.readAsDataURL(file);
    });

    if (!hasError) {
      setError('');
    }
  };

  const removeFlyer = (index: number) => {
    setFlyers(prev => prev.filter((_, i) => i !== index));
  };

  const updateAltText = (index: number, text: string) => {
    setFlyers(prev => prev.map((flyer, i) => 
      i === index ? { ...flyer, altText: text } : flyer
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (flyers.length === 0) {
      setError('Veuillez sélectionner au moins une image');
      return;
    }

    // Vérifier que tous les flyers ont une description
    const hasEmptyAltText = flyers.some(f => !f.altText.trim());
    if (hasEmptyAltText) {
      setError('Veuillez ajouter une description pour chaque flyer');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Envoyer chaque flyer
      for (const flyer of flyers) {
        await onSubmit(flyer.previewUrl, flyer.altText);
      }
      onClose();
    } catch (err) {
      setError('Erreur lors de l\'ajout des flyers');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ajouter un flyer</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Upload d'images multiples */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Images des flyers (PNG ou JPEG) - Plusieurs images possibles
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-6 text-center hover:border-rose-500 transition-colors">
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleFileChange}
                className="hidden"
                id="flyer-upload"
                disabled={isSubmitting}
                multiple
              />
              <label
                htmlFor="flyer-upload"
                className="cursor-pointer block"
              >
                <div className="space-y-2">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-semibold text-rose-600 hover:text-rose-500">
                      Cliquez pour uploader plusieurs images
                    </span>{' '}
                    ou glissez-déposez
                  </div>
                  <p className="text-xs text-gray-500">
                    PNG ou JPEG jusqu'à 5MB chacun • Sélection multiple
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Aperçus et descriptions des flyers */}
          {flyers.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Flyers à ajouter ({flyers.length})
              </label>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {flyers.map((flyer, index) => (
                  <div key={index} className="border border-gray-200 dark:border-slate-600 rounded-lg p-4">
                    <div className="flex gap-4">
                      <img
                        src={flyer.previewUrl}
                        alt={`Aperçu ${index + 1}`}
                        className="w-32 h-32 object-cover rounded-lg"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-start">
                          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Flyer {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFlyer(index)}
                            className="text-red-500 hover:text-red-700"
                            disabled={isSubmitting}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                        <textarea
                          value={flyer.altText}
                          onChange={(e) => updateAltText(index, e.target.value)}
                          placeholder="Description du flyer..."
                          rows={3}
                          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 dark:bg-slate-700 dark:text-white"
                          disabled={isSubmitting}
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Erreur */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Boutons */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting || flyers.length === 0}
              className="flex-1 bg-rose-600 text-white py-3 rounded-lg font-semibold hover:bg-rose-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting 
                ? `Ajout en cours... (${flyers.length} flyer${flyers.length > 1 ? 's' : ''})` 
                : `Ajouter ${flyers.length} flyer${flyers.length > 1 ? 's' : ''}`
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FlyerUploadModal;
