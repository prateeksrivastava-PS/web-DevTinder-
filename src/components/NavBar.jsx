import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { base_url } from "../Utils/constants";
import { removeUser } from "../Utils/userSlice";

// Shared top navigation: shows the signed-in profile and opens the main
// account routes from the avatar menu.
const NavBar = () => {
  // The user value controls the welcome label and avatar fallback.
  const user = useSelector((store) => store.user);
  console.log("USer Data", user);

  const dispatch = useDispatch();

  // End the backend session and clear the locally cached user.
  const logout = async () => {
    try {
      // Clear Redux only after the server invalidates the session cookie.
      await axios.post(base_url + "logout", {}, { withCredentials: true });
      dispatch(removeUser());

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="navbar glass-nav sticky top-0 z-50 min-h-[72px] px-4 sm:px-7 lg:px-10">
      <div className="flex-1">
        <Link to="/" className="flex items-center gap-3">
          <span className="brand-mark text-lg" aria-hidden="true">D</span>
          <span className="text-xl font-black tracking-[-0.04em] text-slate-900">
            Dev<span className="text-indigo-600">Tinder</span>
          </span>
        </Link>
      </div>
      <div className="flex items-center gap-2">
        {user && (
          <span className="hidden md:inline text-sm font-semibold text-slate-500">
            Welcome, <span className="text-slate-900">{user.firstName}</span>
          </span>
        )}
        <div className="dropdown dropdown-end mx-5">
          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-circle avatar ring-1 ring-slate-200 hover:ring-indigo-300"
          >
            {user ? (
              <div className="w-10 rounded-full">
                <img alt="User Photo" src={user.photoUrl || "https://via.placeholder.com/150"} />
              </div>
            ) : (
              <div className="w-10 rounded-full">
                <img
                  alt="Tailwind CSS Navbar component"
                  src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
                />
              </div>
            )}
          </div>
          {/* These links remain available from every routed page. */}
          <ul
            tabIndex={-1}
            className="menu menu-sm dropdown-content surface-card z-50 mt-3 w-56 rounded-2xl p-2"
          >
            <li>
              <Link to="/profile">Profile</Link>
            </li>
            <li>
              <Link to="/connections">Connections</Link>
            </li>
            <li>
              <Link to="/requests">Requests</Link>
            </li>
            <li>
              <a onClick={logout}>Logout</a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NavBar;
