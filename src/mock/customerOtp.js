const OTP_STORAGE_KEY = "samay_customer_otp_pending_v1";
const OTP_TTL_MS = 10 * 60 * 1000;

/** Mock OTP — customer shares verbally; staff types it at counter. */
export const MOCK_CUSTOMER_OTP = "123456";

export function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length <= 10) return digits;
  return digits.slice(-10);
}

export function storePendingCustomerOtp({ phone, customerId }) {
  const payload = {
    phone: normalizePhone(phone),
    customerId,
    code: MOCK_CUSTOMER_OTP,
    expiresAt: Date.now() + OTP_TTL_MS,
  };
  sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(payload));
  return payload;
}

export function readPendingCustomerOtp() {
  try {
    const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (Date.now() > data.expiresAt) {
      sessionStorage.removeItem(OTP_STORAGE_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearPendingCustomerOtp() {
  sessionStorage.removeItem(OTP_STORAGE_KEY);
}

export function verifyPendingCustomerOtp(phone, otp) {
  const pending = readPendingCustomerOtp();
  if (!pending) {
    return { ok: false, message: "OTP expired. Send a new code." };
  }
  if (normalizePhone(phone) !== pending.phone) {
    return { ok: false, message: "Phone number does not match the OTP request." };
  }
  if (String(otp).trim() !== pending.code) {
    return { ok: false, message: "Incorrect OTP. Check the code from the customer." };
  }
  clearPendingCustomerOtp();
  return { ok: true, customerId: pending.customerId };
}