/** Shared public course shapes (catalogue card, detail page, admin preview). Only curriculum outlines — never video keys or lesson content. */
const upcoming = () => ({ isActive: true, startDate: { gte: new Date(Date.now() - 30 * 864e5) } });

export const courseCard = {
  id: true, slug: true, title: true, subtitle: true, thumbnailUrl: true, level: true, mode: true,
  durationWeeks: true, totalDays: true, classesPerWeek: true, classMinutes: true,
  priceCents: true, onlinePriceCents: true, physicalPriceCents: true, currency: true, isFree: true, admissionsOpen: true, isProgram: true,
  category: { select: { slug: true, name: true } },
  instructor: { select: { slug: true, user: { select: { fullName: true } } } },
} as const;

export function courseDetailSelect() {
  return {
    ...courseCard, description: true, audience: true, outcomes: true, requirements: true, tools: true, highlights: true, faqs: true,
    seoTitle: true, seoDescription: true,
    instructor: { select: { slug: true, designation: true, bio: true, expertise: true, portfolioUrl: true, user: { select: { fullName: true, avatarUrl: true } } } },
    batches: { where: upcoming(), orderBy: { startDate: "asc" as const },
      select: { id: true, name: true, mode: true, startDate: true, capacity: true, classroom: { select: { name: true, location: true } },
        schedules: { select: { weekday: true, startTime: true, endTime: true } },
        _count: { select: { enrollments: { where: { status: { in: ["APPROVED", "ACTIVE"] as ("APPROVED" | "ACTIVE")[] } } } } } } },
    modules: { orderBy: { sortOrder: "asc" as const }, select: { id: true, title: true, description: true, durationText: true, outcomes: true,
      lessons: { orderBy: { sortOrder: "asc" as const }, select: { id: true, title: true, type: true, durationSec: true, isPreview: true } } } },
  };
}

export function shapeCourseDetail<T extends { batches: { capacity: number; _count: { enrollments: number } }[] }>(c: T) {
  return { ...c, batches: c.batches.map(({ _count, capacity, ...b }: any) => ({ ...b, capacity, seatsLeft: Math.max(0, capacity - _count.enrollments) })) };
}

export const cardUpcomingBatches = () => ({ batches: { where: upcoming() } });
