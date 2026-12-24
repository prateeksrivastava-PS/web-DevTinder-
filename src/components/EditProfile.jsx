import { useState } from "react";
import UserCard from "./UserCard";
import { useDispatch } from "react-redux";
import axios from "axios";
import { base_url } from "../Utils/constants";
import { addUser } from "../Utils/userSlice";

// Profile editor: initializes fields from the authenticated profile, PATCHes
// edits to the API, and reuses UserCard to preview the updated public profile.
const EditProfile = ({ userInfo }) => {
  // Keep the editable draft separate from Redux until the server confirms save.
  const [firstName, setFirstName] = useState(userInfo?.firstName ?? "");
  const [lastName, setLastName] = useState(userInfo?.lastName ?? "");
  const [age, setAge] = useState(userInfo?.age ?? "");
  const [gender, setGender] = useState(userInfo?.gender ?? "");
  const [about, setAbout] = useState(userInfo?.about ?? "");
  const [photoUrl, setPhotoUrl] = useState(userInfo?.photoUrl ?? "");
  const [showToast, setShowToast] = useState(false);
  const [saving, setSaving] = useState(false);

  const dispatch = useDispatch();

  // Save form values to the REST API and update the Redux user profile.
  const saveProfile = async () => {
    try {
      setSaving(true);
      // Send all editable profile fields as one partial profile update.
      const res = await axios.patch(
        base_url + "profile/edit",
        {
          firstName,
          lastName,
          age,
          gender,
          about,
          photoUrl,
        },
        {
          withCredentials: true,
        },
      );
      console.log("Edit Profile res", res.data.data);
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
      }, 2000);
      // The server response is the canonical profile after a successful save.
      dispatch(addUser(res?.data?.data));
    } catch (err) {
      console.log(err);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="page-shell px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-black uppercase tracking-[0.18em] text-indigo-600">Personal profile</p>
          <h1 className="page-heading text-3xl font-black md:text-4xl">Edit your profile</h1>
          <p className="mt-2 text-slate-500">
            Update your personal information and customize your profile.
          </p>
        </div>

        {/* Form and preview sit side-by-side on wide screens and stack on mobile. */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
          {/* Edit Profile Form */}
          <div className="surface-card min-w-0 rounded-3xl">
            <div className="p-6 md:p-8">
              <h2 className="mb-1 text-2xl font-black text-slate-900">Personal information</h2>
              <p className="mb-6 text-sm text-slate-500">
                Make changes to your profile details.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <fieldset className="min-w-0 space-y-2">
                  <label className="block text-sm font-bold text-slate-700" htmlFor="firstName">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Enter first name"
                  />
                </fieldset>

                <fieldset className="min-w-0 space-y-2">
                  <label className="block text-sm font-bold text-slate-700" htmlFor="lastName">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Enter last name"
                  />
                </fieldset>

                <fieldset className="min-w-0 space-y-2">
                  <label className="block text-sm font-bold text-slate-700" htmlFor="age">
                    Age
                  </label>
                  <input
                    type="number"
                    id="age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Enter age"
                  />
                </fieldset>

                <fieldset className="min-w-0 space-y-2">
                  <label className="block text-sm font-bold text-slate-700" htmlFor="gender">
                    Gender
                  </label>
                  <input
                    type="text"
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Enter gender"
                  />
                </fieldset>
              </div>

              {/* Photo URL is reflected immediately in the preview card. */}
              <fieldset className="mt-4 space-y-2">
                <label className="block text-sm font-bold text-slate-700" htmlFor="photourl">
                  Profile Photo URL
                </label>
                <input
                  type="text"
                  id="photourl"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  placeholder="Paste your image URL"
                />
              </fieldset>

              {/* Bio is also shown in the preview so the user can check truncation. */}
              <fieldset className="mt-4 space-y-2">
                <label className="block text-sm font-bold text-slate-700" htmlFor="about">
                  About Me
                </label>
                <textarea
                  id="about"
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="h-32 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  placeholder="Tell something about yourself..."
                  rows={4}
                />
              </fieldset>

              {/* Save Button */}
              <div className="mt-6">
                <button
                  className="h-12 w-full rounded-xl bg-indigo-600 font-bold text-white shadow-lg shadow-indigo-100 hover:-translate-y-0.5 hover:bg-indigo-700"
                  onClick={saveProfile}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save profile"}
                </button>
              </div>
            </div>
          </div>

          {/* This preview uses the unsaved draft values while editing. */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Profile preview</h2>
              <p className="mt-1 text-sm text-slate-500">
                This is how your profile will look to others.
              </p>
            </div>

            <div className="surface-card min-w-0 w-full rounded-3xl p-4">
              <UserCard
                preview={true}
                users={{
                  firstName,
                  lastName,
                  age,
                  gender,
                  about,
                  photoUrl,
                }}
              />
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
              <span className="text-indigo-500">✦</span>
              <p>Your profile preview updates as you edit.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm successful persistence only after the API request resolves. */}
      {showToast && (
        <div className="toast toast-top toast-center z-50">
          <div className="alert alert-success shadow-lg">
            <span>✓</span>
            <span>Profile updated successfully!</span>
          </div>
        </div>
      )}
    </div>
  );
};
export default EditProfile;
