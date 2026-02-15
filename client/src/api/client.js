const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || res.statusText || 'Request failed');
    err.status = res.status;
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  getEmployees: () => request('/api/employees'),
  addEmployee: (body) => request('/api/employees', { method: 'POST', body: JSON.stringify(body) }),
  deleteEmployee: (id) => request(`/api/employees/${id}`, { method: 'DELETE' }),
  getEmployee: (id) => request(`/api/employees/${id}`),

  getAttendance: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/attendance${q ? `?${q}` : ''}`);
  },
  markAttendance: (body) => request('/api/attendance', { method: 'POST', body: JSON.stringify(body) }),
  getAttendanceByEmployee: (employeeId, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/attendance/employee/${employeeId}${q ? `?${q}` : ''}`);
  },
};
