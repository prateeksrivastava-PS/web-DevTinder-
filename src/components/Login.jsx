import { useState } from "react";
import { useDispatch } from "react-redux";
import { addUser } from "../Utils/userSlice";
import { useNavigate } from "react-router-dom";
import { base_url } from "../Utils/constants";
import axios from "axios";

// Handles account creation and sign-in on one page. Form values stay in local
// component state; successful API responses populate the shared Redux user.
const Login = () => {
  // Controlled inputs keep the credentials and optional signup names in sync
  // with what is displayed in the form.
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("Kobe@2001");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Authenticate an existing user and store the returned profile in Redux.
  const handelLogin = async () => {
    try {
      const res = await fetch(base_url + "login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          emailId,
          password,
        }),
      });
      const data = await res.json();
      console.log("Backend response:", data);
      console.log("errror", res.ok);
      if (!res.ok) {
        return;
      }

      // The login endpoint returns the user profile at the response root.
      dispatch(addUser(data));
      return navigate("/");
    } catch (err) {
      console.log("errror", err);
    }
  };

  // Register a new user and immediately open profile editing.
  const handelSignUp = async () => {
    try {
      const res = await axios.post(
        base_url + "signup",
        {
          firstName: firstName,
          lastName: lastName,
          emailId: emailId,
          password: password,
        },
        {
          withCredentials: true,
        },
      );
      // Signup wraps its new profile in `data`, unlike the login response.
      dispatch(addUser(res.data.data));
      return navigate("/profile");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-3 sm:p-5">
      <div className="mx-auto min-h-[calc(100vh-40px)] max-w-[1180px] overflow-hidden rounded-[32px] border border-white/80 bg-white shadow-[0_30px_90px_rgba(40,48,82,0.16)]">
        <div className="grid min-h-[calc(100vh-40px)] lg:grid-cols-[1.05fr_0.95fr]">
          {/* Desktop brand panel explains the purpose of the developer network. */}
          <section className="auth-hero relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between text-white">
            <span className="auth-dot one" />
            <span className="auth-dot two" />
            <div className="relative z-10 flex items-center gap-3">
              <span className="brand-mark">D</span>
              <span className="text-2xl font-black tracking-tight">DevTinder</span>
            </div>

            <div className="relative z-10 max-w-lg">
              <div className="mb-6 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                Build your developer circle
              </div>
              <h1 className="text-5xl font-black leading-[1.08] tracking-[-0.05em]">
                Find people who
                <span className="block text-[#ff9ba5]">think like you.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-8 text-white/65">
                Meet developers, share ideas, collaborate on projects, and turn
                meaningful connections into real opportunities.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3">
              {[
                ["Discover", "Great people"],
                ["Connect", "Build trust"],
                ["Create", "Ship together"],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                  <p className="font-bold">{title}</p>
                  <p className="mt-1 text-xs text-white/55">{text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* The same form switches between sign-in and signup fields. */}
          <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
            <div className="w-full max-w-md">
              <div className="mb-8 text-center lg:text-left">
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-xl text-white shadow-lg shadow-indigo-200 lg:hidden">
                  D
                </div>
                <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-indigo-600">
                  {isSignUp ? "Join the community" : "Welcome back"}
                </p>
                <h2 className="text-3xl font-black tracking-[-0.04em] text-slate-900 sm:text-4xl">
                  {isSignUp ? "Create your account" : "Sign in to DevTinder"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {isSignUp
                    ? "A few details and your developer network starts here."
                    : "Continue to discover developers and conversations."}
                </p>
              </div>

              <div className="space-y-4">
                {isSignUp && (
                  // Names are collected only for account creation.
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-bold text-slate-700" htmlFor="firstName">
                      First name
                      <input
                        type="text"
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                        placeholder="Prateek"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-bold text-slate-700" htmlFor="lastName">
                      Last name
                      <input
                        type="text"
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                        placeholder="Srivastava"
                      />
                    </label>
                  </div>
                )}

                <label className="block space-y-2 text-sm font-bold text-slate-700" htmlFor="email">
                  Email address
                  <input
                    type="email"
                    id="email"
                    value={emailId}
                    onChange={(e) => setEmailId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="you@example.com"
                  />
                </label>

                <label className="block space-y-2 text-sm font-bold text-slate-700" htmlFor="password">
                  Password
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-normal text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Enter your password"
                  />
                </label>

                <button
                  type="button"
                  className="mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-500 px-5 font-bold text-white shadow-lg shadow-indigo-200 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
                  onClick={() => (isSignUp ? handelSignUp() : handelLogin())}
                >
                  {isSignUp ? "Create account" : "Sign in"}
                </button>
              </div>

              <div className="mt-7 text-center text-sm text-slate-500">
                {isSignUp ? "Already have an account?" : "New to DevTinder?"}
                <button
                  type="button"
                  onClick={() => setIsSignUp((value) => !value)}
                  className="ml-2 font-black text-indigo-600 hover:text-indigo-800"
                >
                  {isSignUp ? "Sign in" : "Create account"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Login;
