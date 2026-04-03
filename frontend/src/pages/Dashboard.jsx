import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import JobList from '../components/JobList';

function Dashboard() {
  const navigate = useNavigate();
  
  const getUserData = () => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  };
  
  const user = getUserData();

  useEffect(() => {
    api.get('/test/protected').catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
          Job Portal MVP
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 font-medium bg-gray-100 px-3 py-1 rounded-full">
            {user.role}
          </span>
          {user.role === 'RECRUITER' && (
            <>
              <button 
                onClick={() => navigate('/my-jobs')}
                className="px-4 py-2 text-sm text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition font-medium"
              >
                My Jobs
              </button>
              <button 
                onClick={() => navigate('/create-job')}
                className="px-4 py-2 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition shadow-sm"
              >
                Post Job
              </button>
            </>
          )}
          <button 
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-lg transition shadow-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Welcome, {user.email}
          </h2>
          <p className="text-gray-500">
            You are logged in automatically via your active session token.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Recent Opportunities</h2>
          <p className="text-gray-500 mb-4">Browse and apply to our latest open roles.</p>
          <JobList />
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
