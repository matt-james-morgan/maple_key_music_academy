import teachers from "../data/teachers";
import programs from "../data/programs";

export const SITE_URL = "https://maplekeymusic.ca";
const SITE_NAME = "Maple Key Music Academy";

const DEFAULT_DESCRIPTION =
  "In-home music lessons in Toronto for all ages and skill levels. Piano, guitar, voice, drums, ukulele, cello, banjo, musical theatre and acting with professional, working musicians.";

export interface PageMeta {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}

const staticPages: Record<string, PageMeta> = {
  "/": {
    title: `${SITE_NAME} | In-Home Music Lessons in Toronto`,
    description: DEFAULT_DESCRIPTION,
  },
  "/about": {
    title: `About Us | ${SITE_NAME}`,
    description:
      "Founded in Toronto in 2024 by musicians Matt Morgan and Bill Kervin, Maple Key is a music school that puts its teachers first, so students learn from working professionals.",
  },
  "/programs": {
    title: `Music Lessons & Programs | ${SITE_NAME}`,
    description:
      "Explore in-home lessons in piano, guitar, voice, drums, ukulele, cello, banjo, musical theatre and acting across Toronto. Beginners to advanced, kids to adults.",
  },
  "/teachers": {
    title: `Our Teachers | ${SITE_NAME}`,
    description:
      "Meet Maple Key's teachers: university-trained, working musicians who teach in-home music lessons across Toronto.",
  },
  "/register": {
    title: `Register for Lessons | ${SITE_NAME}`,
    description: "Sign up for in-home music lessons in Toronto. Tell us about your goals and we'll match you with the right teacher.",
  },
  "/pre-register": {
    title: `Pre-Register | ${SITE_NAME}`,
    description: "Save your spot for upcoming in-home music lessons with Maple Key Music Academy in Toronto.",
  },
  "/refer": {
    title: `Refer a Friend | ${SITE_NAME}`,
    description: "Know someone who'd love music lessons? Refer a friend to Maple Key Music Academy.",
  },
  "/testimonials": {
    title: `Testimonials | ${SITE_NAME}`,
    description: "What students and parents say about in-home music lessons with Maple Key Music Academy.",
  },
  "/resources": {
    title: `Books & Resources | ${SITE_NAME}`,
    description: "Lesson books and learning resources recommended by Maple Key Music Academy teachers.",
  },
  "/articles": {
    title: `Articles | ${SITE_NAME}`,
    description: "Tips, guides and insights on learning music from Maple Key Music Academy teachers.",
  },
  "/faq": {
    title: `FAQ | ${SITE_NAME}`,
    description:
      "Common questions about in-home and online music lessons in Toronto: starting ages, free trial lessons, pricing, billing, instruments and teacher screening.",
  },
  "/cancellation-policy": {
    title: `Cancellation Policy | ${SITE_NAME}`,
    description:
      "Maple Key's lesson cancellation policy: up to 3 lessons per semester can be cancelled with 24 hours' notice and credited to your next invoice.",
  },
  "/apply": {
    title: `Teach With Us | ${SITE_NAME}`,
    description: "Music teachers in Toronto: apply to teach in-home lessons with Maple Key Music Academy.",
  },
};

const truncate = (text: string, max = 158) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`;

// Keeps titles short enough for search results: "Guitar", "Piano & Banjo", or "Music" for 3+.
const teacherRole = (specialty: string) => {
  const parts = specialty.split(",").map((p) => p.trim());
  return parts.length > 2 ? "Music" : parts.join(" & ");
};

export function metaForPath(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (staticPages[path]) return staticPages[path];

  const teacherMatch = path.match(/^\/teacher-bio\/([^/]+)$/);
  if (teacherMatch) {
    const teacher = teachers.find((t) => t.slug === teacherMatch[1]);
    if (teacher) {
      return {
        title: `${teacher.name}, ${teacherRole(teacher.specialty)} Teacher in ${teacher.location} | ${SITE_NAME}`,
        description: truncate(teacher.bio.replace(/\s+/g, " ")),
        image: teacher.image,
      };
    }
  }

  const programMatch = path.match(/^\/programs\/([^/]+)$/);
  if (programMatch) {
    const program = programs.find((p) => p.slug === programMatch[1]);
    if (program) {
      return {
        title: `${program.title} Lessons in Toronto | ${SITE_NAME}`,
        description: truncate(program.description),
        image: program.image,
      };
    }
  }

  return { title: `Page Not Found | ${SITE_NAME}`, description: DEFAULT_DESCRIPTION, noindex: true };
}

/** Every page that gets its own HTML file at build time. */
export const pagePaths = [
  ...Object.keys(staticPages),
  ...programs.map((p) => `/programs/${p.slug}`),
  ...teachers.map((t) => `/teacher-bio/${t.slug}`),
];
