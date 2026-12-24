import EditProfile from "./EditProfile";
import { useSelector } from "react-redux";

// Profile route: select the session user from Redux and pass it to the editor.
const Profile = ()=>{
     const user = useSelector((store) => store.user);

  if (!user) {
    // The shared layout may still be restoring the profile after a page refresh.
    return (
      <div className="page-shell flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-indigo-600"></span>
      </div>
    );
  }
    return (
        <div>
           <EditProfile userInfo={user}/>
        </div>
    )
}

export default Profile;