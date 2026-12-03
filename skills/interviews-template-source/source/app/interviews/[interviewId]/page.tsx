"use client";

import { useParams } from "next/navigation";
import { InterviewDetail } from "@/components/interview-detail";
import { safeDecode } from "@/lib/utils";

export default function InterviewPage() {
  const { interviewId } = useParams<{ interviewId: string }>();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <InterviewDetail interviewId={safeDecode(interviewId)} />
    </div>
  );
}
