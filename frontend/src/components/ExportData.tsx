import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { exportTasksToCSV, exportTasksToPDF } from '../api/export';
import { useTranslation } from 'react-i18next';

const ExportData: React.FC = () => {
  const { t } = useTranslation();
  const [loadingCSV, setLoadingCSV] = useState(false);
  const [loadingPDF, setLoadingPDF] = useState(false);

  const handleExportCSV = async () => {
    setLoadingCSV(true);
    try {
      await exportTasksToCSV();
      toast.success(t('export.csvSuccess'));
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('export.csvFailed'));
    } finally {
      setLoadingCSV(false);
    }
  };

  const handleExportPDF = async () => {
    setLoadingPDF(true);
    try {
      await exportTasksToPDF();
      toast.success(t('export.pdfSuccess'));
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('export.pdfFailed'));
    } finally {
      setLoadingPDF(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">{t('export.title')}</h3>
      <p className="text-gray-700 mb-4">{t('export.description')}</p>
      <div className="flex flex-col space-y-3">
        <button
          onClick={handleExportCSV}
          disabled={loadingCSV}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
        >
          {loadingCSV ? t('export.exporting') : t('export.exportCSV')}
        </button>
        <button
          onClick={handleExportPDF}
          disabled={loadingPDF}
          className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 disabled:opacity-50"
        >
          {loadingPDF ? t('export.exporting') : t('export.exportPDF')}
        </button>
      </div>
    </div>
  );
};

export default ExportData;
