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
        <input name="logoUrl" value={formData.logoUrl} onChange={handleChange} placeholder="URL du logo (optionnel)" className="p-3 border rounded-lg w-full bg-white/50 border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none dark:bg-slate-700/50 dark:border-slate-600 dark:text-slate-100 dark:placeholder-slate-400" />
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