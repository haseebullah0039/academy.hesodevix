"use client";
import { BookOpen, Home, Video, CreditCard, MessageSquare, Bell, Award, CalendarCheck, User, LifeBuoy } from "lucide-react";
import { Shell } from "@/components/dash/Shell";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: Home, exact: true }, { href: "/dashboard/courses", label: "My Courses", icon: BookOpen },
  { href: "/dashboard/live", label: "Live Classes", icon: Video }, { href: "/dashboard/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare }, { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/certificates", label: "Certificates", icon: Award }, { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/profile", label: "My Profile", icon: User }, { href: "/dashboard/support", label: "Support", icon: LifeBuoy },
];
export default function DashLayout({ children }: { children: React.ReactNode }) {
  return <Shell nav={NAV} roles={["STUDENT"]} title="Student Dashboard">{children}</Shell>;
}
