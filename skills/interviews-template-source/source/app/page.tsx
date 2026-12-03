"use client";

import { Suspense } from "react";
import { InterviewCalendar } from "@/components/interview-calendar";

export default function CalendarPage() {
  return (
    <Suspense fallback={null}>
      <InterviewCalendar />
    </Suspense>
  );
}
