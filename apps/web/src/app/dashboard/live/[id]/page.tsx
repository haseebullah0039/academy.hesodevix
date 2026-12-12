"use client";
import { use } from "react";
import { ClassroomRoom } from "@/components/live/ClassroomRoom";
export default function StudentRoom({ params }: { params: Promise<{ id: string }> }) { return <ClassroomRoom sessionId={use(params).id} />; }
