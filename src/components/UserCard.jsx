import axios from "axios";
import { base_url } from "../Utils/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../Utils/feedSlice";

// Reusable profile card used by the discovery feed and live profile preview.
const UserCard = ({ users, preview = false }) => {
  // Accept one profile or a list so the same card can serve both feed and preview.
  const userList = Array.isArray(users) ? users : [users];
  const dispatch= useDispatch();

  // Start the interest/ignore request and optimistically remove the profile
  // from the visible feed so the card does not remain after a decision.
  const handelProfile = async (status, id) => {
    try {
      axios.post(
        base_url + "request/send/" + status + "/" + id,
        {},
        { withCredentials: true },
      );
      dispatch(removeUserFromFeed(id))
    } catch (err) {
      console.log("Full error:", err);
    }
  };

  return (
    // Preview mode keeps the card full-width and hides feed action buttons.
    <div
      className={
        preview
          ? "w-full"
          : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
      }
    >
      {userList.map((user) => (
        <div
          key={user._id || "profile-preview"}
          className={preview ? "w-full" : "w-full max-w-sm"}
        >
          <div
            className={`profile-card ${
              preview ? "w-full max-w-none" : "w-full"
            }`}
          >
            <figure className="relative h-72 w-full bg-slate-100">
              {/* Use a gradient initial if the person has not uploaded a photo. */}
              {user.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt={`${user.firstName || "Developer"} profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="grid h-full w-full place-items-center bg-gradient-to-br from-indigo-100 via-violet-100 to-rose-100 text-7xl font-black text-indigo-400"
                  aria-label="Profile photo not provided"
                  role="img"
                >
                  {user.firstName?.charAt(0)?.toUpperCase() || "D"}
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full p-5">
                <h2 className="text-2xl font-black tracking-tight text-white">
                  {user.firstName} {user.lastName}
                </h2>

                <p className="mt-1 text-sm font-semibold text-white/75">
                  {user.age ? `${user.age} years` : "Developer"}
                  {user.gender ? ` • ${user.gender}` : ""}
                </p>
              </div>
            </figure>

            <div className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                  About
                </h3>
                <span className="h-2 w-2 rounded-full bg-emerald-400 ring-4 ring-emerald-50" title="Available" />
              </div>

              <p className="min-h-[72px] text-sm leading-6 text-slate-600 line-clamp-3 break-words">
                {user.about || "No bio available"}
              </p>

              {/* Profile editing preview is informational, not actionable. */}
              {!preview && (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    className="h-11 rounded-xl border border-slate-200 bg-white font-bold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => handelProfile("ignored", user._id)}
                  >
                    <span className="mr-1">×</span> Ignore
                  </button>

                  <button
                    className="h-11 rounded-xl bg-indigo-600 font-bold text-white shadow-lg shadow-indigo-100 hover:-translate-y-0.5 hover:bg-indigo-700"
                    onClick={() => handelProfile("interested", user._id)}
                  >
                    <span className="mr-1">♡</span> Interested
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default UserCard;
