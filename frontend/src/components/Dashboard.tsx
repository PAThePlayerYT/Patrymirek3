import React, { useState, useEffect } from 'react';
import Chat from './Chat';
import { useAuth } from '../context/AuthContext';

interface CurrencyRates {
  [key: string]: number;
}

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');
  const [currencyRates, setCurrencyRates] = useState<CurrencyRates | null>(null);
  const [loadingRates, setLoadingRates] = useState(false);
  const [ratesError, setRatesError] = useState('');

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchCurrencyRates = async () => {
      setLoadingRates(true);
      setRatesError('');
      try {
        const response = await fetch(`${backendUrl}/api/integrations/exchange-rates?base=USD`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch currency rates');
        }
        const data = await response.json();
        setCurrencyRates(data);
      } catch (error: any) {
        setRatesError(error.message);
      } finally {
        setLoadingRates(false);
      }
    };

    if (token) {
      fetchCurrencyRates();
    }
  }, [token, backendUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleFileUpload = async () => {
    if (!file || !token) {
      setUploadMessage('Please select a file and ensure you are logged in.');
      return;
    }

    setUploadMessage('Uploading...');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${backendUrl}/api/integrations/upload-s3`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'File upload failed.');
      }

      const data = await response.json();
      setUploadMessage(`File uploaded successfully! Key: ${data.fileKey}`);
      setUploadedFileUrl(data.fileUrl);
      setFile(null); // Clear file input
    } catch (error: any) {
      setUploadMessage(`Upload error: ${error.message}`);
    }
  };

  if (!user) {
    return <p className="text-center text-red-500">Please log in to view the dashboard.</p>;
  }

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome, {user.username}!</h1>

      {/* File Upload Section */}
      <section className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">File Upload to S3</h2>
        <input
          type="file"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100 mb-4"
        />
        <button
          onClick={handleFileUpload}
          disabled={!file}
          className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Upload File
        </button>
        {uploadMessage && <p className="mt-3 text-sm text-gray-600">{uploadMessage}</p>}
        {uploadedFileUrl && (
          <p className="mt-3 text-sm text-gray-600">
            View uploaded file: <a href={uploadedFileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Click Here</a>
          </p>
        )}
      </section>

      {/* Currency Exchange Rates Section */}
      <section className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Currency Exchange Rates (Base: USD)</h2>
        {loadingRates && <p>Loading exchange rates...</p>}
        {ratesError && <p className="text-red-500">Error: {ratesError}</p>}
        {currencyRates && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(currencyRates).slice(0, 15).map(([currency, rate]) => (
              <div key={currency} className="p-3 bg-gray-50 rounded-md shadow-sm">
                <span className="font-medium text-gray-800">{currency}:</span> <span className="text-gray-600">{rate.toFixed(4)}</span>
              </div>
            ))}
            <p className="col-span-full text-sm text-gray-500 mt-2">Data from external API, showing first 15 currencies.</p>
          </div>
        )}
      </section>

      {/* Real-time Chat Section */}
      <section className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Real-time Chat</h2>
        {/* For simplicity, a hardcoded 'general' room. In a real app, you'd manage rooms/DMs. */}
        <Chat userId={user.id} room="general" />
      </section>
    </div>
  );
};

export default Dashboard;
