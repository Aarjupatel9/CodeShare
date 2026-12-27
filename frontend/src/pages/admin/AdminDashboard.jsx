import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import adminApi from '../../services/api/adminApi';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { currUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);
  const [defaultUploadLimitMB, setDefaultUploadLimitMB] = useState('1.0');
  const [savingUploadLimit, setSavingUploadLimit] = useState(false);

  useEffect(() => {
    // Check if user is admin
    if (!currUser || currUser.role !== 'admin') {
      toast.error('Admin access required');
      navigate('/');
      return;
    }

    loadDashboardData();
  }, [currUser, navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, activityResponse, settingsResponse] = await Promise.all([
        adminApi.getOverviewStats(),
        adminApi.getActivityLogs({ limit: 10 }),
        adminApi.getSettings()
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      if (activityResponse.success) {
        setRecentActivity(activityResponse.data.activities || []);
      }

      if (settingsResponse.success && Array.isArray(settingsResponse.data)) {
        const uploadLimitSetting = settingsResponse.data.find(
          (setting) => setting.key === 'default_file_size_limit_mb'
        );
        if (uploadLimitSetting && uploadLimitSetting.value !== undefined) {
          setDefaultUploadLimitMB(Number(uploadLimitSetting.value).toFixed(1));
        }
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUploadLimit = async (e) => {
    e.preventDefault();
    const parsedLimit = parseFloat(defaultUploadLimitMB);
    if (!Number.isFinite(parsedLimit) || parsedLimit < 0.1 || parsedLimit > 100) {
      toast.error('Upload limit must be between 0.1 MB and 100 MB');
      return;
    }

    try {
      setSavingUploadLimit(true);
      const response = await adminApi.updateSetting(
        'default_file_size_limit_mb',
        parsedLimit,
        'Default file upload size limit in MB for users without a custom limit'
      );
      if (response.success) {
        setDefaultUploadLimitMB(parsedLimit.toFixed(1));
        toast.success(`Default file upload limit updated to ${parsedLimit.toFixed(1)} MB`);
      } else {
        toast.error(response.message || 'Failed to update upload limit');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update upload limit');
    } finally {
      setSavingUploadLimit(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-full min-w-full bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full min-w-full bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Welcome back, {currUser?.username}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Users */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.users?.total || 0}</p>
                </div>
                <div className="bg-blue-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 font-medium">+{stats.users?.new24h || 0}</span>
                <span className="text-gray-500 ml-2">new today</span>
              </div>
            </div>

            {/* Active Users */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Users (24h)</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.users?.active24h || 0}</p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500">{stats.users?.active7d || 0} active this week</span>
              </div>
            </div>

            {/* Total Documents */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Documents</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.documents?.total || 0}</p>
                </div>
                <div className="bg-purple-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Total Files */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Files</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.files?.total || 0}</p>
                </div>
                <div className="bg-indigo-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => navigate(`/p/${currUser._id}/admin/users`)}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Manage Users</h3>
                <p className="text-sm text-gray-600 mt-2">View and manage all user accounts</p>
              </div>
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => navigate(`/p/${currUser._id}/admin/activity`)}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Activity Logs</h3>
                <p className="text-sm text-gray-600 mt-2">View system activity and logs</p>
              </div>
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          <button
            onClick={() => navigate(`/p/${currUser._id}/admin/documents`)}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Manage Documents</h3>
                <p className="text-sm text-gray-600 mt-2">View and manage all documents</p>
              </div>
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>

        {/* File Upload Settings */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">File Upload Settings</h2>
            <p className="text-sm text-gray-600 mt-1">
              Set the global default file upload limit for users without a custom per-user override in Manage Users.
            </p>
          </div>
          <form onSubmit={handleSaveUploadLimit} className="p-6 flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1 max-w-xs">
              <label htmlFor="defaultUploadLimitMB" className="block text-sm font-medium text-gray-700 mb-1">
                Default Max File Size (MB)
              </label>
              <input
                id="defaultUploadLimitMB"
                type="number"
                step="0.1"
                min="0.1"
                max="100"
                value={defaultUploadLimitMB}
                onChange={(e) => setDefaultUploadLimitMB(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Range: 0.1 – 100 MB (Nginx ceiling: 105M)
              </p>
            </div>
            <button
              type="submit"
              disabled={savingUploadLimit}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              {savingUploadLimit ? 'Saving...' : 'Save Limit'}
            </button>
          </form>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            {recentActivity.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent activity</p>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4 pb-4 border-b border-gray-100 last:border-0">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-600 text-xs font-medium">
                          {activity.userId?.username?.charAt(0).toUpperCase() || 'S'}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{activity.userId?.username || 'System'}</span>
                        {' '}
                        <span className="text-gray-600">{activity.action.replace(/_/g, ' ')}</span>
                        {activity.resourceType && (
                          <span className="text-gray-500"> ({activity.resourceType})</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

