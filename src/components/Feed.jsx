import axios from "axios";
import { base_url } from "../Utils/constants";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../Utils/feedSlice";
import UserCard from "./UserCard";

// Discovery page: requests a page of suggested developers, stores the response
// in Redux, and renders navigation for moving through the result pages.
const Feed = () => {
  const dispatch = useDispatch();
  const feed = useSelector((store) => store.feed);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Keep the API request tied to the active page. The limit controls how many
  // profile cards the server returns for each page.
  const fetchFeed = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(base_url + "feed", {
        withCredentials: true,
        params: {
          page: page,
          limit: 3,
        },
      });

      // Cache both the displayed profiles and the server's page count.
      dispatch(addFeed(res.data.data));
      setTotalPages(res.data.totalPages);

      console.log("Feed response:", res.data);
    } catch (err) {
      console.log("Full error:", err);
    } finally {
      setLoading(false);
    }
  }, [dispatch, page]);

  // Reload whenever the page number changes, including the initial visit.
  useEffect(() => {
    const loadFeed = async () => {
      await fetchFeed();
    };

    loadFeed();
  }, [fetchFeed]);

  return (
    <div className="page-shell">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">

        {/* Header */}
        <div className="mb-9 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-black uppercase tracking-[0.18em] text-indigo-600">
              Developer discovery
            </p>
            <h1 className="page-heading text-3xl font-black md:text-5xl">
              Meet your next collaborator
            </h1>
            <p className="mt-3 max-w-xl text-slate-500">
              Explore developer profiles and find people building what inspires you.
            </p>
          </div>
          <div className="surface-card rounded-2xl px-4 py-3 text-sm font-bold text-slate-600">
            Showing <span className="text-indigo-600">{feed?.length || 0}</span> profiles
          </div>
        </div>

        {/* Render a loading indicator, the profile grid, or an empty result state. */}
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : feed?.length > 0 ? (
          <UserCard users={feed} />
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-6xl mb-4">👥</div>

            <h2 className="text-2xl font-semibold">
              No Profiles Available
            </h2>

            <p className="text-base-content/60 mt-2">
              We couldn't find anyone right now. Please check back later.
            </p>
          </div>
        )}

        {/* Disable navigation at the first/last page and while loading. */}
        <div className="mt-10 flex items-center justify-center gap-3">

          <button
            className="btn rounded-xl border-slate-200 bg-white px-5 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
            disabled={page === 1 || loading}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </button>

          <span className="surface-card rounded-xl px-4 py-3 text-sm font-bold text-slate-600">
            Page {page} of {totalPages}
          </span>

          <button
            className="btn rounded-xl border-indigo-600 bg-indigo-600 px-5 text-white hover:border-indigo-700 hover:bg-indigo-700"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>

        </div>

      </div>
    </div>
  );
};

export default Feed;