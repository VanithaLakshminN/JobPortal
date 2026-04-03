import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function MyJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Track loaded applicants map where key is jobId and value is array of applications
  const [applicantsMap, setApplicantsMap] = useState({});
  const [loadingApplicants, setLoadingApplicants] = useState({});

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  })();

  useEffect(() => {
    if (user.role !== 'RECRUITER') {
      navigate('/dashboard', { replace: true });
      return;
    }

    const fetchMyJobs = async () => {
      try {
        const response = await api.get('/jobs/my');
        setJobs(response.data);
      } catch (err) {
        setError('Failed to fetch your jobs.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyJobs();
  }, [navigate]);

  const loadApplicants = async (jobId) => {
    if (applicantsMap[jobId]) {
      setApplicantsMap(prev => {
        const next = { ...prev };
        delete next[jobId];
        return next;
      });
      return;
    }

    setLoadingApplicants(prev => ({ ...prev, [jobId]: true }));
    try {
      const response = await api.get(`/applications/job/${jobId}`);
      setApplicantsMap(prev => ({ ...prev, [jobId]: response.data }));
    } catch (err) {
      alert('Failed to load applicants for this job');
    } finally {
      setLoadingApplicants(prev => ({ ...prev, [jobId]: false }));
    }
  };

  const handleStatusUpdate = async (jobId, applicationId, newStatus) => {
    try {
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      setApplicantsMap(prev => {
        const updatedJobApplicants = prev[jobId].map(app => 
          app.id === applicationId ? { ...app, status: newStatus } : app
        );
        return { ...prev, [jobId]: updatedJobApplicants };
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'SHORTLISTED': return 'bg-green-50 text-green-700 border-green-200';
      case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200';
      case 'HIRED': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200'; // APPLIED
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Posted Jobs</h2>
            <p className="text-sm text-gray-500 mt-1">Manage your active job listings and view applicants.</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-500 hover:text-gray-700 font-medium px-4 py-2 bg-gray-100 rounded-lg transition"
          >
            Dashboard
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}

        {jobs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-xl font-medium text-gray-600">No jobs posted yet</h3>
            <button
              onClick={() => navigate('/create-job')}
              className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Post your first job
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => {
              const applicants = applicantsMap[job.id];
              const isLoading = loadingApplicants[job.id];
              const isExpanded = !!applicants;

              return (
                <div key={job.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{job.title}</h3>
                      <div className="flex gap-3 text-sm text-gray-500 mt-2">
                        {job.location && <span>📍 {job.location}</span>}
                        {job.jobType && <span className="text-indigo-600 font-medium">{job.jobType.replace('_', ' ')}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => loadApplicants(job.id)}
                      disabled={isLoading}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                        isExpanded 
                          ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      {isLoading ? 'Loading...' : isExpanded ? 'Hide Applicants' : 'View Applicants'}
                    </button>
                  </div>

                  {/* Applicants Expansion Area */}
                  {isExpanded && (
                    <div className="mt-6 pt-4 border-t border-gray-100 bg-gray-50 -mx-6 -mb-6 p-6 rounded-b-2xl">
                      <h4 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">
                        Applicant Pool ({applicants.length})
                      </h4>
                      
                      {applicants.length === 0 ? (
                        <p className="text-sm text-gray-500 italic bg-white p-4 rounded-lg shadow-sm">No applications received yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {applicants.map(app => (
                            <div key={app.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                              <div>
                                <h5 className="font-semibold text-gray-900">{app.candidateName}</h5>
                                <a href={`mailto:${app.candidateEmail}`} className="text-sm text-indigo-600 hover:underline">
                                  {app.candidateEmail}
                                </a>
                                <p className="text-xs text-gray-400 mt-1">
                                  Applied {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Just now'}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 text-xs font-bold rounded-full border uppercase ${getStatusStyle(app.status)}`}>
                                  {app.status}
                                </span>
                                
                                <select
                                  value={app.status}
                                  onChange={(e) => handleStatusUpdate(job.id, app.id, e.target.value)}
                                  className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 font-medium text-gray-600 transition cursor-pointer"
                                  title="Update Applicant Status"
                                >
                                  <option value="APPLIED">Applied</option>
                                  <option value="SHORTLISTED">Shortlisted</option>
                                  <option value="REJECTED">Rejected</option>
                                  <option value="HIRED">Hired</option>
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyJobs;
