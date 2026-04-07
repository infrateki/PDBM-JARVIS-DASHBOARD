import { PageWrapper } from "@/components/layout/PageWrapper";
import { Bot } from "lucide-react";

export default function JarvisPage() {
  return (
    <PageWrapper title="JARVIS" subtitle="AI-powered business development assistant">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Bot className="w-12 h-12 text-gray-200 mb-4" />
        <div className="text-sm text-gray-400">JARVIS coming soon</div>
        <div className="text-xs text-gray-300 mt-1">Conversational AI for pipeline analysis, proposal drafting, and strategic recommendations</div>
      </div>
    </PageWrapper>
  );
}
