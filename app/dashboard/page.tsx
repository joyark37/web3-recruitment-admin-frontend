'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

function getAuthHeader() {
  const auth = localStorage.getItem('admin_auth');
  return auth ? `Basic ${auth}` : '';
}

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  category: string;
  status: string;
  createdAt: string;
  viewCount: number;
  applicationCount: number;
}

interface JobViewStats {
  jobId: number;
  jobTitle: string;
  company: string;
  totalViews: number;
  uniqueIPs: number;
  viewsToday: number;
  viewsThisWeek: number;
}

interface Application {
  id: number;
  jobId: number;
  name: string;
  email: string;
  resumeText: string | null;
  resumeFilename: string | null;
  coverLetter: string | null;
  status: string;
  createdAt: string;
}

interface DailyView {
  date: string;
  views: number;
}

async function fetchJobs(): Promise<Job[]> {
  const res = await fetch(`${API_BASE}/api/admin/jobs`, {
    headers: { 'Authorization': getAuthHeader() },
  });
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
}

async function fetchViewStats(): Promise<JobViewStats[]> {
  const res = await fetch(`${API_BASE}/api/admin/stats/views`, {
    headers: { 'Authorization': getAuthHeader() },
  });
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

async function fetchApplications(): Promise<Application[]> {
  const res = await fetch(`${API_BASE}/api/admin/applications`, {
    headers: { 'Authorization': getAuthHeader() },
  });
  if (!res.ok) throw new Error('Failed to fetch applications');
  return res.json();
}

async function fetchDailyViews(): Promise<DailyView[]> {
  const res = await fetch(`${API_BASE}/api/admin/stats/daily`, {
    headers: { 'Authorization': getAuthHeader() },
  });
  if (!res.ok) return [];
  return res.json();
}

const COLORS = ['#9333ea', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

export default function Dashboard() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobViewStats[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [dailyViews, setDailyViews] = useState<DailyView[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'applications'>('overview');
  const [expandedApp, setExpandedApp] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [jobsData, statsData, appsData, dailyData] = await Promise.all([
        fetchJobs(),
        fetchViewStats(),
        fetchApplications(),
        fetchDailyViews(),
      ]);
      setJobs(jobsData);
      setStats(statsData);
      setApplications(appsData);
      setDailyViews(dailyData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (!auth) {
      router.push('/');
      return;
    }
    loadData();
  }, [loadData, router]);

  const handleLogout = () => {
    localStorage.removeItem('admin_auth');
    router.push('/');
  };

  const totalViews = stats.reduce((sum, s) => sum + s.totalViews, 0);
  const totalApps = applications.length;
  const uniqueVisitors = stats.reduce((sum, s) => sum + s.uniqueIPs, 0);

  // Pie chart data
  const pieData = stats.map((stat, index) => ({
    name: stat.jobTitle.length > 10 ? stat.jobTitle.slice(0, 10) + '...' : stat.jobTitle,
    value: stat.totalViews,
    color: COLORS[index % COLORS.length],
  })).sort((a, b) => b.value - a.value).slice(0, 8);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-gray-400">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800/80 backdrop-blur border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold text-white">招聘管理后台</h1>
            <nav className="flex gap-4">
              <button
                onClick={() => setActiveTab('overview')}
                className={`text-sm ${activeTab === 'overview' ? 'text-purple-400' : 'text-gray-400 hover:text-white'}`}
              >
                数据概览
              </button>
              <button
                onClick={() => setActiveTab('jobs')}
                className={`text-sm ${activeTab === 'jobs' ? 'text-purple-400' : 'text-gray-400 hover:text-white'}`}
              >
                职位管理
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`text-sm ${activeTab === 'applications' ? 'text-purple-400' : 'text-gray-400 hover:text-white'}`}
              >
                投递管理
              </button>
            </nav>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-white"
          >
            退出登录
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <p className="text-gray-400 text-sm">总浏览量</p>
                <p className="text-2xl font-bold text-white mt-1">{totalViews}</p>
              </div>
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <p className="text-gray-400 text-sm">独立访客</p>
                <p className="text-2xl font-bold text-white mt-1">{uniqueVisitors}</p>
              </div>
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <p className="text-gray-400 text-sm">在招职位</p>
                <p className="text-2xl font-bold text-white mt-1">{jobs.length}</p>
              </div>
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <p className="text-gray-400 text-sm">总投递</p>
                <p className="text-2xl font-bold text-white mt-1">{totalApps}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2 gap-6">
              {/* Pie Chart */}
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <h2 className="text-white font-medium mb-4">职位浏览占比</h2>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-gray-500">
                    暂无数据
                  </div>
                )}
              </div>

              {/* Line Chart */}
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <h2 className="text-white font-medium mb-4">浏览趋势 (近7天)</h2>
                {dailyViews.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyViews}>
                      <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Line type="monotone" dataKey="views" stroke="#9333ea" strokeWidth={2} dot={{ fill: '#9333ea' }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-gray-500">
                    暂无数据
                  </div>
                )}
              </div>
            </div>

            {/* View Stats Table */}
            <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-700">
                <h2 className="text-white font-medium">职位浏览排行</h2>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-800/50">
                    <th className="text-left text-gray-400 text-sm py-3 px-4">职位</th>
                    <th className="text-left text-gray-400 text-sm py-3 px-4">公司</th>
                    <th className="text-right text-gray-400 text-sm py-3 px-4">今日</th>
                    <th className="text-right text-gray-400 text-sm py-3 px-4">本周</th>
                    <th className="text-right text-gray-400 text-sm py-3 px-4">总浏览</th>
                    <th className="text-right text-gray-400 text-sm py-3 px-4">独立IP</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((stat) => (
                    <tr key={stat.jobId} className="border-t border-gray-700">
                      <td className="py-3 px-4 text-white">{stat.jobTitle}</td>
                      <td className="py-3 px-4 text-gray-400">{stat.company}</td>
                      <td className="py-3 px-4 text-right text-green-400">{stat.viewsToday}</td>
                      <td className="py-3 px-4 text-right text-blue-400">{stat.viewsThisWeek}</td>
                      <td className="py-3 px-4 text-right text-white font-medium">{stat.totalViews}</td>
                      <td className="py-3 px-4 text-right text-gray-400">{stat.uniqueIPs}</td>
                    </tr>
                  ))}
                  {stats.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">
                        暂无数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Jobs Tab */}
        {activeTab === 'jobs' && (
          <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-800/50">
                  <th className="text-left text-gray-400 text-sm py-3 px-4">职位</th>
                  <th className="text-left text-gray-400 text-sm py-3 px-4">公司</th>
                  <th className="text-left text-gray-400 text-sm py-3 px-4">类型</th>
                  <th className="text-left text-gray-400 text-sm py-3 px-4">状态</th>
                  <th className="text-right text-gray-400 text-sm py-3 px-4">浏览</th>
                  <th className="text-right text-gray-400 text-sm py-3 px-4">投递</th>
                  <th className="text-left text-gray-400 text-sm py-3 px-4">发布时间</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="border-t border-gray-700">
                    <td className="py-3 px-4 text-white">{job.title}</td>
                    <td className="py-3 px-4 text-gray-400">{job.company}</td>
                    <td className="py-3 px-4 text-gray-300">{job.type}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        job.status === 'active' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {job.status === 'active' ? '活跃' : job.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-purple-400">{job.viewCount}</td>
                    <td className="py-3 px-4 text-right text-blue-400">{job.applicationCount}</td>
                    <td className="py-3 px-4 text-gray-400">{new Date(job.createdAt).toLocaleDateString('zh-CN')}</td>
                  </tr>
                ))}
                {jobs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      暂无职位
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div className="space-y-4">
            {applications.map((app) => {
              const job = jobs.find(j => j.id === app.jobId);
              const isExpanded = expandedApp === app.id;
              
              return (
                <div 
                  key={app.id} 
                  className={`bg-gray-800 rounded-lg border border-gray-700 overflow-hidden ${isExpanded ? 'border-purple-500/50' : ''}`}
                >
                  <div 
                    className="px-4 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-700/50"
                    onClick={() => setExpandedApp(isExpanded ? null : app.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                        {app.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-medium">{app.name}</p>
                        <p className="text-gray-400 text-sm">{app.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-white text-sm">{job?.title || `ID: ${app.jobId}`}</p>
                        <p className="text-gray-500 text-sm">{job?.company}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        app.status === 'pending' 
                          ? 'bg-yellow-500/20 text-yellow-400' 
                          : 'bg-green-500/20 text-green-400'
                      }`}>
                        {app.status === 'pending' ? '待处理' : app.status}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-700 pt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-500 text-sm mb-1">投递时间</p>
                          <p className="text-white">{new Date(app.createdAt).toLocaleString('zh-CN')}</p>
                        </div>
                      </div>

                      {app.coverLetter && (
                        <div>
                          <p className="text-gray-500 text-sm mb-2">求职信</p>
                          <div className="bg-gray-900 rounded p-3 text-gray-300 text-sm">
                            {app.coverLetter}
                          </div>
                        </div>
                      )}

                      {app.resumeText && (
                        <div>
                          <p className="text-gray-500 text-sm mb-2">
                            简历 {app.resumeFilename && <span className="text-gray-600">({app.resumeFilename})</span>}
                          </p>
                          <div className="bg-gray-900 rounded p-3 text-gray-300 text-sm max-h-48 overflow-y-auto">
                            <pre className="whitespace-pre-wrap">{app.resumeText}</pre>
                          </div>
                        </div>
                      )}

                      <a 
                        href={`mailto:${app.email}`}
                        className="inline-flex px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded text-white text-sm"
                      >
                        回复邮件
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
            {applications.length === 0 && (
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-12 text-center">
                <p className="text-gray-500">暂无投递记录</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
