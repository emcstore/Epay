export const SESSION_COOKIE = "egypay_session";
export function adminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
    displayName: process.env.ADMIN_DISPLAY_NAME || "مدير النظام",
  };
}
export function sessionToken() {
  return process.env.SESSION_SECRET || "egypay-demo-session-secret-change-me";
}
