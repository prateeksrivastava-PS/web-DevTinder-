
import axios from "axios";
import { base_url } from "../Utils/constants";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../Utils/connectionSlice";
import { useNavigate } from "react-router-dom";

// Connections page: fetches accepted relationships, caches them in Redux,
// and offers a direct route into each person's one-to-one conversation.
const Connections = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const connections = useSelector((store) => store.connections);

  // Fetch accepted connections and cache the response in Redux.
  const fetchConnections = useCallback(async () => {
    try {
      // The API returns the signed-in user's accepted connections.
      const res = await axios.get(base_url + "user/connections", {
        withCredentials: true,
      });

      dispatch(addConnections(res.data.data));
      console.log("Get Response of Connections", res);
    } catch (err) {
      console.log(err);
    }
  }, [dispatch]);

  useEffect(() => {
    const loadConnections = async () => {
      await fetchConnections();
    };

    loadConnections();
  }, [fetchConnections]);

  if (!connections) return;

  // Keep an empty-state view distinct from the still-loading null state above.
  if (connections.length === 0)
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="surface-card max-w-md rounded-3xl p-10 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-3xl">🤝</div>
          <h1 className="text-2xl font-black text-slate-900">No connections yet</h1>
          <p className="mt-3 text-slate-500">Discover developers in the feed to start your network.</p>
        </div>
      </div>
    );

  return (
    <div className="page-shell">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <p className="mb-2 text-sm font-black uppercase tracking-[0.18em] text-indigo-600">Your network</p>
          <h1 className="page-heading text-3xl font-black md:text-4xl">Connections</h1>
          <p className="mt-2 text-slate-500">{connections.length} people in your developer circle</p>
        </div>

      <div className="flex flex-col gap-4">
        {connections.map((data) => {
          const {
            _id,
            firstName,
            lastName,
            photoUrl,
            age,
            gender,
            about,
          } = data;

          return (
            <div
              key={_id}
              className="surface-card rounded-2xl transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="card-body flex flex-row items-center gap-5 p-5">

                        {/* Avatar identifies the connection beside their profile details. */}
                <div className="avatar shrink-0">
                  <div className="w-20 h-20 rounded-full ring-4 ring-indigo-50">
                    <img
                      src={photoUrl || "https://via.placeholder.com/150"}
                      alt={`${firstName} profile`}
                    />
                  </div>
                </div>

                {/* Show optional demographic details and a short bio. */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold truncate">
                    {firstName} {lastName}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    {age ? `${age} years` : "Age not specified"}
                    {gender ? ` • ${gender}` : ""}
                  </p>

                  <p className="text-sm mt-3 text-base-content/80 line-clamp-2 break-words">
                    {about || "No bio available"}
                  </p>
                </div>

                {/* The accepted relationship is established by this page's API. */}
                <div className="hidden sm:block shrink-0">
                  <span className="badge badge-success badge-outline">
                    Connected
                  </span>
                </div>

                {/* Pass the connection's user ID to the parameterized chat route. */}
                <div className="shrink-0">
                  <button
                    className="h-11 rounded-xl bg-indigo-600 px-5 font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700"
                    onClick={() => navigate(`/chat/${_id}`)}
                  >
                    <span>Chat</span>
                  </button>
                </div>

              </div>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

export default Connections;