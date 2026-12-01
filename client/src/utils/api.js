async function handleJsonResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchHealth() {
  const res = await fetch('/api/health');
  return handleJsonResponse(res);
}

export async function fetchAuthorities() {
  const res = await fetch('/api/authorities');
  return handleJsonResponse(res);
}

export async function parseTranscript(transcript, language = 'hi-IN', { city = '', state = '' } = {}) {
  const res = await fetch('/api/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language, city, state })
  });
  return handleJsonResponse(res);
}

export async function fetchComplaints({
  department = '',
  status = '',
  search = '',
  phone = '',
  state = ''
} = {}) {
  const params = new URLSearchParams();
  if (department && department !== 'All') params.set('department', department);
  if (status && status !== 'All') params.set('status', status);
  if (search) params.set('search', search);
  if (phone) params.set('phone', phone);
  if (state) params.set('state', state);
  const query = params.toString();
  const res = await fetch(`/api/complaints${query ? `?${query}` : ''}`);
  return handleJsonResponse(res);
}

export async function fetchComplaintById(id) {
  const res = await fetch(`/api/complaints/${encodeURIComponent(id)}`);
  return handleJsonResponse(res);
}

export async function submitComplaint(payload) {
  const res = await fetch('/api/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleJsonResponse(res);
}

export async function upvoteComplaint(id) {
  const res = await fetch(`/api/complaints/${encodeURIComponent(id)}/upvote`, {
    method: 'PATCH'
  });
  return handleJsonResponse(res);
}

export async function updateComplaintStatus(id, payload) {
  const res = await fetch(`/api/complaints/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleJsonResponse(res);
}

export async function escalateComplaint(id, payload) {
  const res = await fetch(`/api/complaints/${encodeURIComponent(id)}/escalate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleJsonResponse(res);
}
