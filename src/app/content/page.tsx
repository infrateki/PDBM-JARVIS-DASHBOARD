import { PageWrapper } from "@/components/layout/PageWrapper";
import { Megaphone } from "lucide-react";

export default function ContentPage() {
  return (
    <PageWrapper title="Content" subtitle="Marketing and proposal content">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Megaphone className="w-12 h-12 text-gray-200 mb-4" />
        <div className="text-sm text-gray-400">Content coming soon</div>
        <div className="text-xs text-gray-300 mt-1">Proposal templates, capability statements, and marketing materials</div>
      </div>
    </PageWrapper>
  );
}
