import { apiRequest } from './api';

export async function getDriverApplications({ status = '', page = 1, limit = 10, signal } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (status) {
    params.set('status', status);
  }
  return apiRequest(`/admin/drivers?${params.toString()}`, {
    method: 'GET',
    signal,
  });
}

export async function verifyDriverApplication(driverProfileId, { status, rejectionReason }) {
  return apiRequest(`/admin/drivers/${driverProfileId}/verify`, {
    method: 'PATCH',
    body: rejectionReason ? { status, rejectionReason } : { status },
  });
}
