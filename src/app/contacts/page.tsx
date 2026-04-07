import { PageWrapper } from "@/components/layout/PageWrapper";
import { contacts } from "@/lib/mock-data";

export default function ContactsPage() {
  return (
    <PageWrapper title="Contacts" subtitle={`${contacts.length} contacts across your pipeline`}>
      <div className="border border-gray-200 divide-y divide-gray-100">
        <div className="grid grid-cols-5 text-xs text-gray-400 uppercase tracking-wide px-4 py-2">
          <div>Name</div>
          <div>Title</div>
          <div>Organization</div>
          <div>Airport</div>
          <div>Last Contact</div>
        </div>
        {contacts.map((contact) => (
          <div key={contact.id} className="grid grid-cols-5 px-4 py-3 text-sm hover:bg-gray-50 cursor-pointer items-center">
            <div>
              <div className="font-medium text-gray-800">{contact.name}</div>
            </div>
            <div className="text-xs text-gray-600">{contact.title}</div>
            <div className="text-xs text-gray-600">{contact.organization}</div>
            <div className="text-xs font-mono font-semibold text-pdbm-blue">{contact.airport}</div>
            <div className="text-xs text-gray-400">{new Date(contact.lastContact).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
          </div>
        ))}
      </div>
    </PageWrapper>
  );
}
