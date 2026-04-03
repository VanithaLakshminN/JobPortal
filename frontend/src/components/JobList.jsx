import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function JobList() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyState, setApplyState] = useState({});

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  })();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs');
        setJobs(response.data);
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError('Failed to load jobs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleApply = async (jobId) => {
    setApplyState(prev => ({ ...prev, [jobId]: { loading: true, applied: false, error: null } }));
    
    try {
      await api.post('/applications', { jobId });
      setApplyState(prev => ({ ...prev, [jobId]: { loading: false, applied: true, error: null } }));
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to apply';
      if (err.response?.status === 400 && errMsg === 'Already applied') {
        setApplyState(prev => ({ ...prev, [jobId]: { loading: false, applied: true, error: null } }));
      } else {
        const isProfileIncomplete = errMsg.toLowerCase().includes('complete your profile');
        setApplyState(prev => ({ 
          ...prev, 
          [jobId]: { 
            loading: false, 
            applied: false, 
            error: errMsg,
            isProfileIncomplete 
          } 
        }));
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-center">
        {error}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-medium text-gray-600">No jobs posted yet</h3>
        <p className="text-gray-400 mt-2">Check back later for new opportunities!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      {jobs.map((job) => {
        const jobStatus = applyState[job.id] || {};
        
        return (
          <div 
            key={job.id} 
            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">{job.title}</h3>
              {job.jobType && (
                <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap ml-2">
                  {job.jobType.replace('_', ' ')}
                </span>
              )}
            </div>
            
            <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow">
              {job.description}
            </p>
            
            <div className="space-y-2 mt-auto pt-4 border-t border-gray-50">
              {job.location && (
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.242-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </div>
              )}
              
              {(job.salaryMin || job.salaryMax) && (
                <div className="flex items-center text-sm text-gray-600">
                  <svg className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  ${job.salaryMin ? job.salaryMin.toLocaleString() : '0'} 
                  {job.salaryMax ? ` - $${job.salaryMax.toLocaleString()}` : '+'}
                </div>
              )}
            </div>

            {user.role === 'CANDIDATE' && (
              <div className="mt-6 pt-4 border-t border-gray-100">
                {jobStatus.error && (
                  <p className="text-red-500 text-xs mb-3 font-medium">{jobStatus.error}</p>
                )}
                
                {jobStatus.isProfileIncomplete ? (
                  <button
                    onClick={() => navigate('/profile')}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-bold bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100 transition shadow-sm"
                  >
                    Go to Profile →
                  </button>
                ) : (
                  <button
                    onClick={() => handleApply(job.id)}
                    disabled={jobStatus.loading || jobStatus.applied}
                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      jobStatus.applied
                        ? 'bg-green-50 text-green-700 border border-green-200 cursor-not-allowed'
                        : jobStatus.loading
                        ? 'bg-indigo-100 text-indigo-400 cursor-wait'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md'
                    }`}
                  >
                    {jobStatus.applied 
                      ? '✓ Applied' 
                      : jobStatus.loading 
                      ? 'Applying...' 
                      : 'Apply Now'}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default JobList;
