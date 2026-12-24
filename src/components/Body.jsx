import { Outlet, useNavigate } from "react-router-dom";
import NavBar from "./NavBar";
import Footer from "./Footer";
import axios from "axios";
import { base_url } from "../Utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../Utils/userSlice";
import { useEffect } from "react";

// Shared route layout. Restores the session-backed user profile, then keeps
// the navbar/footer around the active child page rendered by <Outlet />.
const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userData = useSelector((store) => store.user);

  useEffect(() => {
    // A refresh clears in-memory Redux state, so ask the server to restore
    // the profile from its session cookie before treating the user as logged out.
    const fetchUser = async () => {
      if (userData?._id) return;

      try {
        const res = await axios.get(base_url + "profile/view", {
          withCredentials: true,
        });

        dispatch(addUser(res.data));
      } catch (err) {
        console.error("Error fetching user:", err);

        if (err.response?.status === 401 || err.response?.status === 400) {
          navigate("/login", { replace: true });
        }
      }
    };

    fetchUser();
  }, [userData, dispatch, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1">
        {/* Nested route content is rendered here without replacing the shell. */}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Body;
