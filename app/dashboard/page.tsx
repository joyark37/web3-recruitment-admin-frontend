'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  TrendingUp, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  ExternalLink,
  Mail,
  Search,
  RefreshCw,
  Calendar,
  Globe,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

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

export default function Dashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<JobViewStats[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'applications'>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedApp, setExpandedApp] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [jobsData, statsData, appsData] = await Promise.all([
        fetchJobs(),
        fetchViewStats(),
        fetchApplications(),
      ]);
      setJobs(jobsData);
      setStats(statsData);
      setApplications(appsData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_auth');
    window.location.href = '/';
  };

  const totalViews = stats.reduce((sum, s) => sum + s.totalViews, 0);
  const totalApps = applications.length;
  const uniqueVisitors = stats.reduce((sum, s) => sum + s.uniqueIPs, 0);

  const statsCards = [
    { 
      label: '总浏览量', 
      value: totalViews, 
      icon: TrendingUp, 
      color: 'purple',
      trend: '+12%',
      trendUp: true 
    },
    { 
      label: '独立访客', 
      value: uniqueVisitors, 
      icon: Users, 
      color: 'blue',
      trend: '+8%',
      trendUp: true 
    },
    { 
      label: '在招职位', 
      value: jobs.length, 
      icon: Briefcase, 
      color: 'green',
      trend: '0%',
      trendUp: null 
    },
    { 
      label: '总投递', 
      value: totalApps, 
      icon: FileText, 
      color: 'amber',
      trend: '+24%',
      trendUp: true 
    },
  ];

  const colorMap: Record<string, string> = {
    purple: 'from-purple-500 to-purple-600',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    amber: 'from-amber-500 to-amber-600',
  };

  const tabs = [
    { id: 'overview', label: '数据概览', icon: LayoutDashboard },
    { id: 'jobs', label: '职位管理', icon: Briefcase },
    { id: 'applications', label: '投递管理', icon: Users },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} bg-[#0d0d12] border-r border-white/5`}>
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">招聘管理</span>
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="p-2.5 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-all"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-white border border-purple-500/20'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} />
                {sidebarOpen && <span className="font-medium">{tab.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut size={18} />
            {sidebarOpen && <span className="font-medium">退出登录</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#0d0d12]/80 backdrop-blur-xl border-b border-white/5">
          <div className="flex items-center justify-between px-8 py-5">
            <div>
              <h2 className="text-2xl font-bold text-white">{tabs.find(t => t.id === activeTab)?.label}</h2>
              <p className="text-gray-500 text-sm mt-1">Welcome back, Admin</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleRefresh}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
              </button>
              <a 
                href="http://localhost:3000/recruitment" 
                target="_blank"
                className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-gray-300 hover:text-white transition-all text-sm font-medium"
              >
                <ExternalLink size={16} />
                查看招聘页
              </a>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {statsCards.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div 
                      key={stat.label} 
                      className="bg-[#0d0d12] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-gray-500 text-sm">{stat.label}</p>
                          <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                          <div className={`flex items-center gap-1 mt-2 text-sm ${
                            stat.trendUp === true ? 'text-green-400' : stat.trendUp === false ? 'text-red-400' : 'text-gray-500'
                          }`}>
                            {stat.trendUp === true && <ArrowUpRight size={14} />}
                            {stat.trendUp === false && <ArrowDownRight size={14} />}
                            {stat.trendUp !== null && <span>{stat.trend}</span>}
                          </div>
                        </div>
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[stat.color]} bg-opacity-20`}>
                          <Icon className={`w-5 h-5 text-${stat.color}-400`} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* View Stats */}
              <div className="bg-[#0d0d12] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                    职位浏览排行
                  </h3>
                  <span className="text-gray-500 text-sm">最近7天数据</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-white/[0.02]">
                        <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">排名</th>
                        <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">职位</th>
                        <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">公司</th>
                        <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">今日</th>
                        <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">本周</th>
                        <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">总浏览</th>
                        <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">独立IP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.map((stat, i) => (
                        <tr key={stat.jobId} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-sm font-medium ${
                              i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                              i === 1 ? 'bg-gray-400/20 text-gray-300' :
                              i === 2 ? 'bg-amber-600/20 text-amber-500' :
                              'bg-white/5 text-gray-500'
                            }`}>
                              {i + 1}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-white font-medium">{stat.jobTitle}</td>
                          <td className="py-4 px-6 text-gray-400">{stat.company}</td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-green-500/10 text-green-400 text-sm">{stat.viewsToday}</span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-sm">{stat.viewsThisWeek}</span>
                          </td>
                          <td className="py-4 px-6 text-right text-white font-medium">{stat.totalViews}</td>
                          <td className="py-4 px-6 text-right text-gray-400">{stat.uniqueIPs}</td>
                        </tr>
                      ))}
                      {stats.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-gray-500">
                            暂无数据
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Jobs Tab */}
          {activeTab === 'jobs' && (
            <div className="bg-[#0d0d12] border border-white/5 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-white/[0.02]">
                      <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">职位</th>
                      <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">公司</th>
                      <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">类型</th>
                      <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">状态</th>
                      <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">浏览</th>
                      <th className="text-right py-4 px-6 text-gray-400 font-medium text-sm">投递</th>
                      <th className="text-left py-4 px-6 text-gray-400 font-medium text-sm">发布时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="py-4 px-6 text-white font-medium">{job.title}</td>
                        <td className="py-4 px-6 text-gray-400">{job.company}</td>
                        <td className="py-4 px-6">
                          <span className="px-3 py-1.5 bg-white/5 rounded-lg text-gray-300 text-sm">{job.type}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-3 py-1.5 rounded-lg text-sm ${
                            job.status === 'active' 
                              ? 'bg-green-500/10 text-green-400' 
                              : 'bg-gray-500/10 text-gray-400'
                          }`}>
                            {job.status === 'active' ? '活跃' : job.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-purple-400 font-medium">{job.viewCount}</span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-blue-400 font-medium">{job.applicationCount}</span>
                        </td>
                        <td className="py-4 px-6 text-gray-400">{new Date(job.createdAt).toLocaleDateString('zh-CN')}</td>
                      </tr>
                    ))}
                    {jobs.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-500">
                          暂无职位
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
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
                    className={`bg-[#0d0d12] border border-white/5 rounded-2xl overflow-hidden transition-all ${isExpanded ? 'border-purple-500/20' : ''}`}
                  >
                    <div 
                      className="px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] transition-all"
                      onClick={() => setExpandedApp(isExpanded ? null : app.id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                          {app.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{app.name}</p>
                          <p className="text-gray-500 text-sm flex items-center gap-2">
                            <Mail size={12} />
                            {app.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-white font-medium">{job?.title || `ID: ${app.jobId}`}</p>
                          <p className="text-gray-500 text-sm">{job?.company}</p>
                        </div>
                        <div className={`p-2 rounded-lg bg-white/5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-6 pb-6 border-t border-white/5 pt-5 space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-gray-500 text-sm mb-1">投递时间</p>
                            <p className="text-white flex items-center gap-2">
                              <Calendar size={14} className="text-gray-400" />
                              {new Date(app.createdAt).toLocaleString('zh-CN')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-sm mb-1">状态</p>
                            <span className={`inline-flex px-3 py-1 rounded-lg text-sm ${
                              app.status === 'pending' 
                                ? 'bg-yellow-500/10 text-yellow-400' 
                                : 'bg-green-500/10 text-green-400'
                            }`}>
                              {app.status === 'pending' ? '待处理' : app.status}
                            </span>
                          </div>
                        </div>

                        {app.coverLetter && (
                          <div>
                            <p className="text-gray-500 text-sm mb-2">求职信</p>
                            <div className="bg-white/5 rounded-xl p-4 text-gray-300">
                              {app.coverLetter}
                            </div>
                          </div>
                        )}

                        {app.resumeText && (
                          <div>
                            <p className="text-gray-500 text-sm mb-2">
                              简历 {app.resumeFilename && <span className="text-gray-600">({app.resumeFilename})</span>}
                            </p>
                            <div className="bg-white/5 rounded-xl p-4 max-h-48 overflow-y-auto">
                              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">{app.resumeText}</pre>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-3 pt-2">
                          <a 
                            href={`mailto:${app.email}`}
                            className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 rounded-xl text-white text-sm font-medium transition-all"
                          >
                            <Mail size={16} />
                            回复邮件
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {applications.length === 0 && (
                <div className="bg-[#0d0d12] border border-white/5 rounded-2xl p-12 text-center">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500">暂无投递记录</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
