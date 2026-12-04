// EmailJS sends contact-form messages straight to the team's Gmail (the recipient is set in the template).
// The service ID, template ID and public key are all meant to be public (they ship in the browser bundle).
// Each env var overrides its default if set at build time.
export const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_860ybzq";
export const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_7xvs1ln";
export const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "WPWFKNXHUDpN0Khhg";
