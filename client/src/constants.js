// Keep in step with STATUSES in server/src/models/Application.js
export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
