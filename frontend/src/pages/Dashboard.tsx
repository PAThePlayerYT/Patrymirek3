import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import TaskBoard from '../components/TaskBoard';
import { useTranslation } from 'react-i18next';
import NotificationsSettings from '../components/NotificationsSettings';
import ExportData from '../components/ExportData';
import AdminPanel from '../components/AdminPanel';
import { UserRole } from '../api/types';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold leading-tight text-gray-900">{t('dashboard.title')}</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">{t('dashboard.welcome')}, {user?.name || user?.email}!</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200"
            >
              {t('dashboard.logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <TaskBoard />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            <NotificationsSettings />
            <ExportData />
            {user?.role === UserRole.ADMIN && <AdminPanel />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
