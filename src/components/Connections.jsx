
import axios from "axios";
import { base_url } from "../Utils/constants";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../Utils/connectionSlice";
import { useNavigate } from "react-router-dom";

// Displays accepted connections and links each connection to its chat route.
const Connections = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const connections = useSelector((store) => store.connections);

  // Fetch accepted connections and cache the response in Redux.
  const fetchConnections = useCallback(async () => {
    try {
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

  if (connections.length === 0)
    return (
      <div className="text-center mt-10">
        <h1 className="text-2xl font-bold">No Connections Found</h1>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto my-10 px-4">
      <h1 className="text-3xl font-bold mb-2">My Connections</h1>

      <p className="text-gray-500 mb-6">
        People you are connected with
      </p>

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
              className="card bg-base-100 shadow-md border border-base-300 hover:shadow-lg transition-shadow"
            >
              <div className="card-body flex flex-row items-center gap-5 p-5">

                {/* Profile Image */}
                <div className="avatar shrink-0">
                  <div className="w-20 h-20 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                    <img
                      src={photoUrl || "https://via.placeholder.com/150"}
                      alt={`${firstName} profile`}
                    />
                  </div>
                </div>

                {/* User Details */}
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

                {/* Connection Badge */}
                <div className="hidden sm:block shrink-0">
                  <span className="badge badge-success badge-outline">
                    Connected
                  </span>
                </div>

                {/* Chat Button */}
                <div className="shrink-0">
                  <button
                    className="btn btn-primary btn-sm sm:btn-md"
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
  );
};

export default Connections;