import axios from "axios";
import { base_url } from "../Utils/constants";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRequest, removeRequest } from "../Utils/requestSlice";

// Requests page: retrieves incoming connection invitations and lets the user
// accept or reject each request through the review endpoint.
const Requests = () => {
  const requests = useSelector((store) => store.request);
  const dispatch = useDispatch();

  // Load pending requests sent by other users.
  const fetchRequests = useCallback(async () => {
    try {
      // Requests include the sender profile needed to render each invitation.
      const res = await axios.get(base_url + "user/requests/received", {
        withCredentials: true,
      });
      dispatch(addRequest(res.data.data));
    } catch (err) {
      // Block for handel err
      console.log(err);
    }
  }, [dispatch]);

  // Submit the review status; remove the request from the visible list only
  // after the API confirms the decision.
  const reviewRequest = async (status, _id) => {
    try {
      await axios.post(
        base_url + "request/review/" + status + "/" + _id,
        {},
        { withCredentials: true },
      );
      dispatch(removeRequest(_id))
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    const loadRequests = async () => {
      await fetchRequests();
    };

    loadRequests();
  }, [fetchRequests]);
  // Null indicates the initial fetch has not populated this Redux slice yet.
  if (!requests) return;
  if (requests.length === 0)
    return (
      <div className="page-shell flex items-center justify-center px-4">
        <div className="surface-card max-w-md rounded-3xl px-10 py-12 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-3xl">✦</div>
          <h1 className="text-2xl font-black text-slate-900">No requests found</h1>
          <p className="mt-3 text-slate-500">When someone wants to connect, their request will appear here.</p>
        </div>
      </div>
    );

  return (
    <div className="page-shell px-4 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-black uppercase tracking-[0.18em] text-indigo-600">Pending invitations</p>
            <h1 className="page-heading text-3xl font-black md:text-4xl">
            Connection Requests
            </h1>
            <p className="mt-2 text-slate-500">People who are interested in connecting with you.</p>
          </div>
          <span className="surface-card rounded-xl px-4 py-3 text-sm font-bold text-indigo-600">
            {requests.length} pending
          </span>
        </div>

        {/* Each card retains the request ID for accept/reject API actions. */}
        <div className="flex flex-col gap-5">
          {requests.map((request) => {
            const { _id, fromUserId, status, createdAt } = request;

            return (
              <div
                key={_id}
                className="surface-card rounded-3xl transition hover:-translate-y-1"
              >
                <div className="card-body p-5">
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    {/* Sender avatar and summary help identify who requested. */}
                    <div className="avatar shrink-0">
                      <div className="w-24 h-24 rounded-full ring-4 ring-indigo-50">
                        <img src={fromUserId?.photoUrl || "https://via.placeholder.com/150"} alt="User Profile" />
                      </div>
                    </div>

                    {/* The status and creation date add context to the request. */}
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <h2 className="text-xl font-bold">
                        {fromUserId?.firstName} {fromUserId?.lastName}
                      </h2>

                      <span className="badge badge-success badge-outline mt-2">
                        {status}
                      </span>

                      <p className="text-sm text-base-content/50 mt-3">
                        <span className="font-medium">Received:</span>{" "}
                        {new Date(createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* These buttons perform server-side request review. */}
                    <div className="flex gap-3 w-full sm:w-auto">
                      <button className="h-11 flex-1 rounded-xl bg-indigo-600 px-4 font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 sm:w-28" onClick={()=>reviewRequest("accepted",_id)}>
                        ✓ Accept
                      </button>

                      <button className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 font-bold text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:w-28" onClick={()=>reviewRequest("rejected",_id)}>
                        ✕ Reject
                      </button>
                    </div>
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

export default Requests;
