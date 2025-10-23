import React, { useState, useEffect } from 'react';
import { Offer, OfferCategory } from '../types';

interface OfferFormProps {
  onSubmit: (offer: Omit<Offer, 'id' | 'createdAt'> | Offer) => void;
  onCancel: () => void;
  initialData?: Offer | null;
}

const OfferForm: React.FC<OfferFormProps> = ({ onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    logoUrl: '',
    promotion: '',
    howTo: '',
    category: OfferCategory.AUTRES,
    backgroundImage: '',
  });
  const [imageType, setImageType] = useState<'logo' | 'background'>('logo');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        address: initialData.address,
        phone: initialData.phone || '',
        logoUrl: initialData.logoUrl || '',
        promotion: initialData.promotion,
        howTo: initialData.howTo,
        category: initialData.category,
        backgroundImage: (initialData as any).backgroundImage || '',
      });
      // Déterminer le type d'image
      if ((initialData as any).backgroundImage) {
        setImageType('background');
      } else if (initialData.logoUrl) {
        setImageType('logo');
      }
    } else {
        setFormData({
            name: '',
            address: '',
            phone: '',
            logoUrl: '',
            promotion: '',
            howTo: '',
            category: OfferCategory.AUTRES,
            backgroundImage: '',
        });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.match(/image\/(png|jpeg|jpg)/)) {
      alert('Seuls les fichiers PNG et JPEG sont acceptés');
      return;
    }

    // Vérifier la taille (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('L\'image ne doit pas dépasser 2MB');
      return;
    }

    setUploading(true);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      
      if (imageType === 'logo') {
        setFormData(prev => ({ ...prev, logoUrl: base64, backgroundImage: '' }));
      } else {
        setFormData(prev => ({ ...prev, backgroundImage: base64, logoUrl: '' }));
      }
      
      setUploading(false);
    };

    reader.onerror = () => {
      alert('Erreur lors de la lecture du fichier');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSubmit = { ...formData };
    if (!dataToSubmit.logoUrl) {
      delete dataToSubmit.logoUrl;
    }
    if (initialData) {
      onSubmit({ ...initialData, ...dataToSubmit });
    } else {
      onSubmit(dataToSubmit as Omit<Offer, 'id' | 'createdAt'>);
    }
  };

  return (
    <div className="bg-slate-100 p-6 sm:p-8 rounded-2xl shadow-sm mb-8 border border-slate-200/80 dark:bg-slate-800 dark:border-slate-700">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{initialData ? 'Modifier' : 'Ajouter'} une offre</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="name" value={formData.name} onChange={handleChange} placeholder="Nom de l'enseigne" required className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
          <select name="category" value={formData.category} onChange={handleChange} required className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100">
            {Object.values(OfferCategory).map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <input name="address" value={formData.address} onChange={handleChange} placeholder="Adresse" required className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
        <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Téléphone (optionnel)" className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
        
        {/* Image Upload Section */}
        <div className="space-y-3 p-4 bg-white/80 dark:bg-slate-700/80 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            🖼️ Image de l'enseigne (optionnel)
          </label>
          
          {/* Type d'image selector */}
          <div className="flex gap-3 mb-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={imageType === 'logo'}
                onChange={() => setImageType('logo')}
                className="w-4 h-4 text-rose-600"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">Logo (petit, en haut à droite)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={imageType === 'background'}
                onChange={() => setImageType('background')}
                className="w-4 h-4 text-rose-600"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">Image de fond (arrière-plan)</span>
            </label>
          </div>

          {/* File input */}
          <div className="relative">
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageUpload}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 dark:file:bg-rose-900/30 dark:file:text-rose-300"
            />
          </div>

          {/* Image preview */}
          {(formData.logoUrl || formData.backgroundImage) && (
            <div className="mt-3">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">Aperçu :</p>
              <div className={`relative ${imageType === 'background' ? 'h-32' : 'h-20 w-20'} bg-slate-200 dark:bg-slate-600 rounded-lg overflow-hidden`}>
                <img
                  src={imageType === 'logo' ? formData.logoUrl : formData.backgroundImage}
                  alt="Aperçu"
                  className={imageType === 'background' ? 'w-full h-full object-cover' : 'w-full h-full object-contain p-2'}
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, logoUrl: '', backgroundImage: '' }))}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  title="Supprimer l'image"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500 dark:text-slate-400">
            💡 Formats acceptés : PNG, JPEG • Taille max : 2MB
          </p>
        </div>

        <textarea name="promotion" value={formData.promotion} onChange={handleChange} placeholder="Description de la promotion" required rows={3} className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
        <textarea name="howTo" value={formData.howTo} onChange={handleChange} placeholder="Comment obtenir la promotion" required rows={2} className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
        <div className="flex justify-end space-x-4 pt-4">
          <button type="button" onClick={onCancel} className="px-6 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition-colors dark:bg-slate-600 dark:text-slate-100 dark:hover:bg-slate-500">Annuler</button>
          <button type="submit" className="px-6 py-2 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700 transition-colors">{initialData ? 'Sauvegarder' : 'Ajouter'}</button>
        </div>
      </form>
    </div>
  );
};

export default OfferForm;