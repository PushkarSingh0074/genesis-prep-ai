import {
  FaBell,
  FaCheckCircle,
  FaRobot,
  FaTrophy,
  FaChartLine,
} from "react-icons/fa";

// Step 2: Added onMarkAllRead parameter inside the component signature props
function NotificationDropdown({ 
  notifications = [], 
  onClose,
  onNotificationClick,
  onMarkAllRead
}) {
  return (
    <div
  className="
  absolute
  right-0
  top-16
  w-96
  rounded-2xl
  border
  border-slate-800
  bg-slate-900
  shadow-2xl
  z-[9999]
  overflow-hidden
  "
>
      {/* Step 1: Updated Header layout tree with "Mark all" button action bindings */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FaBell className="text-cyan-400" />
          <h2 className="text-white font-semibold">
            Notifications
          </h2>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onMarkAllRead}
            className="text-xs text-cyan-400 hover:text-cyan-300 transition"
          >
            Mark all
          </button>

          <button
            onClick={onClose}
            className="text-xs text-gray-400 hover:text-white transition"
          >
            Close
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="max-h-[420px] overflow-y-auto">

        {notifications.length === 0 ? (
          <div className="p-10 text-center">
            <FaBell className="mx-auto text-4xl text-slate-700 mb-4" />
            <p className="text-gray-400">
              No notifications yet.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            let Icon = FaBell;

            switch (item.type) {
              case "achievement":
                Icon = FaTrophy;
                break;

              case "score":
                Icon = FaChartLine;
                break;

              case "recommendation":
                Icon = FaRobot;
                break;

              case "success":
                Icon = FaCheckCircle;
                break;

              default:
                Icon = FaBell;
            }

            return (
              <div
                key={item._id || item.id}
                onClick={() => onNotificationClick && onNotificationClick(item)}
                className={`px-5 py-4 border-b border-slate-800 hover:bg-slate-800 transition cursor-pointer ${
                  !item.read ? "bg-cyan-500/5" : ""
                }`}
              >
                <div className="flex gap-4">

                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="text-cyan-400" />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-sm">
                      {item.title}
                    </h3>

                    <p className="text-gray-400 text-xs mt-1">
                      {item.message}
                    </p>

                    {item.time && (
                      <p className="text-gray-500 text-[11px] mt-2">
                        {item.time}
                      </p>
                    )}
                  </div>

                </div>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}

export default NotificationDropdown;