import { PageWrapper } from "@/components/layout/PageWrapper";
import { Shield } from "lucide-react";

export default function IntelPage() {
  return (
    <PageWrapper title="Intel" subtitle="Market intelligence and competitive analysis">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Shield className="w-12 h-12 text-gray-200 mb-4" />
        <div className="text-sm text-gray-400">Intel coming soon</div>
        <div className="text-xs text-gray-300 mt-1">Airport market data, competitor tracking, and industry news</div>
      </div>
    </PageWrapper>
  );
}
