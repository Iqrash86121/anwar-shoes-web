// Sab kuch yahan se change hota hai. Rang index.css ke :root me hain.
export const STORE = {
  name: "Anwar Shoes House",
  tagline: "Step into style",
  about: "Anwar Shoes House brings quality footwear for men, women and kids. Browse the collection, pick your size and order in minutes on WhatsApp.",
  mark: "/logo-mark.png", // header: sirf nishan, transparent
  logo: "/logo-full.png", // footer: poora logo, transparent
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMBER || "923001234567",
  currency: "Rs.",
};
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Same target groups as the shop app
export const GENDERS = ["Men", "Women", "Juniors", "Kids", "NewBorn"];
const GENDER_LABELS = { NewBorn: "New Born" };
export const genderLabel = (g) => GENDER_LABELS[g] || g;
