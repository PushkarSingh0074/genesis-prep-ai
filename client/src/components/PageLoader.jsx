import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Planet } from "./Logo";

// Shown while a page loads data: real layout + a small spinning planet, no fake skeleton blocks.
export default function PageLoader({ shell = true, label = "Loading…" }) {
  const body = (
    <div className="flex flex-1 flex-col items-center justify-center gap-3">
      <div style={{ animation: "floaty 3s ease-in-out infinite" }}><Planet size={150} /></div>
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
  if (!shell) return <div className="flex h-screen">{body}</div>;
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col max-md:pb-16">
        <Topbar />
        {body}
      </div>
    </div>
  );
}
