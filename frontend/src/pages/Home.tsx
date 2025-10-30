import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';

const Home: React.FC = () => {
  const { isAuthenticated, user, isLoading, logoutUser } = useAuth();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4 bg-gradient-to-br from-blue-100 to-indigo-200 text-gray-800">
      <h1 className="text-5xl font-extrabold text-indigo-700 mb-6 drop-shadow-lg">Welcome to the Full-Stack App!</h1>
      <p className="text-xl text-center max-w-2xl mb-8 leading-relaxed">
        This application demonstrates a robust full-stack architecture with React, Node.js, PostgreSQL, and secure authentication.
      </p>

      {isLoading ? (
        <p className="text-lg">Loading authentication status...</p>
      ) : isAuthenticated ? (
        <div className="text-center">
          <p className="text-2xl font-semibold mb-4">Hello, {user?.firstName || user?.email}!</p>
          <Link
            to="/dashboard"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 mr-4"
          >
            Go to Dashboard
          </Link>
          <button
            onClick={logoutUser}
            className="inline-block bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="space-x-4">
          <Link
            to="/login"
            className="inline-block bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="inline-block bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
          >
            Register
          </Link>
        </div>
      )}

      <p className="mt-12 text-gray-600 text-sm">
        Built with React, Node.js (Express), PostgreSQL, JWT & Google OAuth2.
      </p>
    </div>
  );
};

export default Home;
