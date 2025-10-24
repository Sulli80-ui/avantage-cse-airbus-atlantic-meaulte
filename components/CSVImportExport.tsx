import React, { useState } from 'react';
import { useToast } from '../contexts/ToastContext';
import axios from 'axios';

const CSVImportExport: React.FC = () => {
  const { addToast } = useToast();
  const [importing, setImporting] = useState(false);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    setImporting(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/offers/import-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      addToast(`${response.data.imported} offres importées avec succès !`, 'success');
      window.location.reload(); // Reload to show new offers
    } catch (error) {
      addToast('Erreur lors de l\'import CSV', 'error');
    } finally {
      setImporting(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get('/api/offers/export-csv', {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `offers_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      addToast('Export CSV réussi !', 'success');
    } catch (error) {
      addToast('Erreur lors de l\'export CSV', 'error');
    }
  };

  return (
    <div className="flex gap-3 items-center">
      <label className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
        {importing ? '🔄 Import...' : '📄 Importer CSV'}
        <input
          type="file"
          accept=".csv"
          onChange={handleImport}
          disabled={importing}
          className="hidden"
        />
      </label>
      <button
        onClick={handleExport}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
      >
        📥 Exporter CSV
      </button>
    </div>
  );
};

export default CSVImportExport;