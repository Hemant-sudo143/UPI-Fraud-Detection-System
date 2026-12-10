export const validateUpiId = (upiId) => {
  if (!upiId || typeof upiId !== 'string' || upiId.trim().length === 0) {
    return { isValid: false, error: 'Please enter a UPI ID.' };
  }

  const trimmed = upiId.trim();

  if (!trimmed.includes('@')) {
    return { isValid: false, error: "UPI ID must contain '@' (e.g. name@okhdfc)." };
  }

  const upiRegex = /^[\w.-]+@[\w.-]+$/;
  if (!upiRegex.test(trimmed)) {
    return { isValid: false, error: 'UPI ID contains invalid characters.' };
  }

  if (trimmed.length > 100) {
    return { isValid: false, error: 'UPI ID is too long.' };
  }

  return { isValid: true, error: null };
};