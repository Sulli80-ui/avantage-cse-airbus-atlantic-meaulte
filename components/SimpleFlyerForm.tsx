import React, { useState } from 'react';

interface SimpleFlyerFormProps {
  onComplete: () => void;
}

const SimpleFlyerForm: React.FC<SimpleFlyerFormProps> = ({ onComplete }) => {
  const [imageUrl, setImageUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!imageUrl.trim() || !altText.trim()) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/flyers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, altText }),
      });

      if (response.ok) {
        setImageUrl('');
        setAltText('');
        onComplete();
      } else {
        setError('Erreur lors de l\'ajout du flyer');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          URL de l'image
        </label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
          disabled={isSubmitting}
        />
        <p className="text-xs text-gray-500 mt-1">
          Astuce : Utilisez des images depuis Unsplash, Pexels ou votre propre hébergement
        </p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Description / Texte alternatif
        </label>
        <textarea
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Description du flyer..."
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
          disabled={isSubmitting}
        />
      </div>

      {/* Preview */}
      {imageUrl && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Aperçu :</p>
          <img
            src={imageUrl}
            alt="Preview"
            className="w-full h-48 object-cover rounded-lg"
            onError={() => setError('URL d\'image invalide')}
          />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold hover:bg-rose-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Ajout en cours...' : 'Ajouter le flyer'}
      </button>
    </form>
  );
};

export default SimpleFlyerForm;
