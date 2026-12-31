import { Bell } from "lucide-react";
import { useState } from "react";

//* browsers only show the permission prompt in response to a click
const EnableNotifications = () => {
  const [permission, setPermission] = useState(() =>
    "Notification" in window ? Notification.permission : "denied"
  );

  if (permission !== "default") return null;
  return (
    <button
      type="button"
      onClick={async () => setPermission(await Notification.requestPermission())}
      title="Turn on notifications"
      className="m-2 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-xs font-medium text-stone-200 transition-colors hover:bg-white/[0.1] lg:m-3"
    >
      <Bell className="size-4 shrink-0" />
      <span className="md:sr-only lg:not-sr-only">Turn on notifications</span>
    </button>
  );
};

export default EnableNotifications;
