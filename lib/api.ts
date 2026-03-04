const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';
const ADMIN_USER = process.env.NEXT_PUBLIC_ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.NEXT_PUBLIC_ADMIN_PASS || 'admin123';

function getAuthHeader() {
  const credentials = btoa(`${ADMIN_USER}:${ADMIN_PASS}`);
  return `Basic ${credentials}`;
}

export interface Job {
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

export interface JobViewStats {
  jobId: number;
  jobTitle: string;
  company: string;
  totalViews: number;
  uniqueIPs: number;
  viewsToday: number;
  viewsThisWeek: number;
}

export interface Application {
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

export async function fetchJobs(): Promise<Job[]> {
  const res = await fetch(`${API_BASE}/api/admin/jobs`, {
    headers: {
      'Authorization': getAuthHeader(),
    },
  });
  if (!res.ok) throw new Error('Failed to fetch jobs');
  return res.json();
}

export async function fetchViewStats(): Promise<JobViewStats[]> {
  const res = await fetch(`${API_BASE}/api/admin/stats/views`, {
    headers: {
      'Authorization': getAuthHeader(),
    },
  });
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function fetchApplications(): Promise<Application[]> {
  const res = await fetch(`${API_BASE}/api/admin/applications`, {
    headers: {
      'Authorization': getAuthHeader(),
    },
  });
  if (!res.ok) throw new Error('Failed to fetch applications');
  return res.json();
}
