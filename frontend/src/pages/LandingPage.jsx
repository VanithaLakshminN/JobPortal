import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function LandingPage() {
  const [healthStatus, setHealthStatus] = useState('Checking health...');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/health')
      .then(response => {
        setHealthStatus(response.data);
      })
      .catch(error => {
        setHealthStatus('Backend is not running');
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
      <div className="max-w-md w-full p-8 bg-white shadow-xl rounded-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
          Job Portal MVP
        </h1>
        <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-100 flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${healthStatus === 'Backend is running' ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <p className="text-gray-700 font-medium">
            {healthStatus}
          </p>
        </div>
        <button 
          onClick={() => navigate('/login')}
          className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-200 text-white font-semibold rounded-xl transition duration-200 shadow-md">
          Portal Entry
        </button>
      </div>
    </div>
  );
}

export default LandingPage;
