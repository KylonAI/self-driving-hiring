"use client";

import { useParams } from "next/navigation";
import { CandidateDetail } from "@/components/candidate-detail";
import { safeDecode } from "@/lib/utils";

export default function CandidatePage() {
  const { candidateId } = useParams<{ candidateId: string }>();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <CandidateDetail candidateId={safeDecode(candidateId)} />
    </div>
  );
}
