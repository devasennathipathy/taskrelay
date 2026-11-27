// Section links for the current dashboard. items: [{ id, label, icon: Icon }]
export default function Sidebar({ items }) {
  return (
    <aside className="hidden w-52 shrink-0 border-r border-slate-800 p-3 md:block">
      <nav className="sticky top-16 space-y-1">
        {items.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            <Icon className="h-4 w-4 text-slate-500" /> {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
