"use client";

import { useParams } from "next/navigation";
import { InterviewDetail } from "@/components/interview-detail";
import { safeDecode } from "@/lib/utils";

/** Same detail as /interviews/:id without App navigation, for a 16:9 capture. */
export default function PresentInterviewPage() {
  const { interviewId } = useParams<{ interviewId: string }>();
  return (
    <div className="h-screen overflow-y-auto bg-background">
      <InterviewDetail interviewId={safeDecode(interviewId)} presentation />
    </div>
  );
}
