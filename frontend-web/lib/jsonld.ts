import { site } from "./site";

export const person = {
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: site.name,
  alternateName: "Joey Karkit Pang",
  url: site.url,
  image: `${site.url}/opengraph-image`,
  jobTitle: "Graduate full-stack software engineer",
  description: site.description,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Brunel University London", url: "https://www.brunel.ac.uk" },
  knowsAbout: [
    "Full-stack development",
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Python",
    "FastAPI",
    "Node.js",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "CI/CD",
    "Local LLM inference",
    "Ollama",
    "Proxmox",
  ],
  worksFor: { "@type": "Organization", name: "WebSprint", url: "https://websprint.co.uk" },
  sameAs: [site.github.url, site.linkedin.url],
};

// One graph so search engines can link the site, the profile page and the person.
export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name, inLanguage: "en-GB", publisher: { "@id": person["@id"] } },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#profilepage`,
      url: site.url,
      name: site.title,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: { "@id": person["@id"] },
      inLanguage: "en-GB",
    },
    person,
  ],
};
