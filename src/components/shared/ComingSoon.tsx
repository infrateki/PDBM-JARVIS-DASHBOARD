import { PageWrapper } from "@/components/layout/PageWrapper";
import { Construction } from "lucide-react";
import Link from "next/link";

interface ComingSoonProps {
  module: string;
  description: string;
  phase?: string;
}

export function ComingSoon({ module, description, phase = "Sprint 2" }: ComingSoonProps) {
  return (
    <PageWrapper>
      <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center">
        <Construction className="w-10 h-10 text-primary/30 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-1">{module}</h2>
        <p className="text-sm text-gray-500 max-w-md mb-2">{description}</p>
        <p className="text-xs text-gray-400 mb-6">Scheduled: {phase}</p>
        <Link
          href="/"
          className="text-xs text-primary hover:underline font-medium"
        >
          ← Back to Command Center
        </Link>
      </div>
    </PageWrapper>
  );
}
