export const BRAND = {
  academy: "HesoDevix Academy",
  company: "HesoDevix Studio",
  companyUrl: "https://hesodevixstudio.com",
  academyUrl: "https://academy.hesodevixstudio.com",
  /** Main contact channel. International format without "+" for wa.me links. */
  whatsappNumber: "923420401494",
  whatsappDisplay: "0342 0401494",
  email: "contact@hesodevixstudio.com",
  founder: "Haseebullah",
  founderUrl: "https://haseebullah.pro",
  /** Set to the founder's real LinkedIn profile URL (https://www.linkedin.com/in/...) to show the LinkedIn button. Left empty until provided. */
  founderGithub: "https://github.com/haseebullah0039",
  founderLinkedIn: "https://www.linkedin.com/in/haseeb-ullah-640531253/",
  location: "Chakdara, Lower Dir, Khyber Pakhtunkhwa, Pakistan",
} as const;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://academy.hesodevixstudio.com";

export function whatsappUrl(message = "Assalam o Alaikum! I would like to know about HesoDevix Academy admissions.") {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
