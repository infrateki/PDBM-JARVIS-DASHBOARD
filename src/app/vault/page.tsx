import { PageWrapper } from "@/components/layout/PageWrapper";
import { FolderLock } from "lucide-react";

export default function VaultPage() {
  return (
    <PageWrapper title="Vault" subtitle="Secure document repository">
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <FolderLock className="w-12 h-12 text-gray-200 mb-4" />
        <div className="text-sm text-gray-400">Vault coming soon</div>
        <div className="text-xs text-gray-300 mt-1">Secure document storage and version control</div>
      </div>
    </PageWrapper>
  );
}
