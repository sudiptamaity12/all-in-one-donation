export const getSubmissionErrorMessage = (err) => {
  const data = err?.response?.data;

  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  const firstFieldError = Object.entries(data || {}).find(([, value]) => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value.trim().length > 0;
    return false;
  });

  if (firstFieldError) {
    const [, value] = firstFieldError;
    if (Array.isArray(value)) return value[0];
    if (typeof value === 'string') return value;
  }

  return 'Submission failed. Please check your inputs.';
};
