"use client";
import { BarChart3, BookOpen, Building2, CreditCard, FileText, Folder, GraduationCap, Inbox, MessageSquare, ScrollText, Settings, Users, Video, Bell, Layers, Award, Images, ClipboardList, UserCheck } from "lucide-react";
import { Shell, type NavItem } from "@/components/dash/Shell";
import { useAuth } from "@/lib/auth";

const ALL: (NavItem & { staffOnly?: boolean })[] = [
  { href: "/admin", label: "Overview", icon: BarChart3, exact: true, staffOnly: true },
  { href: "/admin/courses", label: "Courses", icon: BookOpen }, { href: "/admin/categories", label: "Categories", icon: Folder, staffOnly: true },
  { href: "/admin/live", label: "Live & Attendance", icon: Video }, { href: "/admin/submissions", label: "Assignments", icon: FileText },
  { href: "/admin/student-verification", label: "Student Verification", icon: UserCheck, staffOnly: true },
  { href: "/admin/students", label: "Students & Users", icon: Users, staffOnly: true }, { href: "/admin/applications", label: "Applications", icon: ClipboardList, staffOnly: true }, { href: "/admin/enrollments", label: "Enrollments", icon: GraduationCap, staffOnly: true },
  { href: "/admin/certificates", label: "Certificates", icon: Award, staffOnly: true }, { href: "/admin/gallery", label: "Gallery", icon: Images, staffOnly: true },
  { href: "/admin/payments", label: "Payments", icon: CreditCard, staffOnly: true }, { href: "/admin/batches", label: "Batches & Classrooms", icon: Building2, staffOnly: true },
  { href: "/admin/content", label: "Website Content", icon: Layers, staffOnly: true }, { href: "/admin/inbox", label: "Contact Inbox", icon: Inbox, staffOnly: true },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare }, { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/settings", label: "Settings", icon: Settings, staffOnly: true }, { href: "/admin/audit", label: "Activity Logs", icon: ScrollText, staffOnly: true },
];
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const staff = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const nav = ALL.filter((n) => staff || !n.staffOnly);
  return <Shell nav={nav} roles={["SUPER_ADMIN", "ADMIN", "INSTRUCTOR"]} title={staff ? "Admin Panel" : "Instructor Panel"}>{children}</Shell>;
}
