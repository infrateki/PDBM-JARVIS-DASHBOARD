import { PageWrapper } from "@/components/layout/PageWrapper";
import { FileText } from "lucide-react";

export default function BriefsPage() {
  return (
    <PageWrapper title="Briefs" subtitle="Strategic briefings and reports">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <FileText className="w-12 h-12 text-gray-200 mb-4" />
        <div className="text-sm text-gray-400">Briefs coming soon</div>
        <div className="text-xs text-gray-300 mt-1">AI-generated pursuit briefs and competitive intelligence</div>
      </div>
    </PageWrapper>
  );
}
