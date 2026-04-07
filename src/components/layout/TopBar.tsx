import { Bell, Search } from "lucide-react";

export function TopBar() {
  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-6 fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-pdbm-blue rounded flex items-center justify-center">
            <span className="text-white text-xs font-bold">P</span>
          </div>
          <span className="font-semibold text-pdbm-blue text-sm tracking-wide uppercase">PDBM</span>
        </div>
        <span className="text-gray-300">|</span>
        <span className="text-gray-500 text-sm">Aviation Business Intelligence</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded px-3 py-1.5 w-64">
          <Search className="w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search opportunities, contacts..."
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
          />
        </div>
        <button className="relative p-1.5 text-gray-500 hover:text-pdbm-blue">
          <Bell className="w-4 h-4" />
          <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-7 h-7 bg-pdbm-blue rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-medium">SC</span>
          </div>
        </div>
      </div>
    </header>
  );
}
