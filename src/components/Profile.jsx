import EditProfile from "./EditProfile";
import { useSelector } from "react-redux";

// Profile route: read the current user and delegate editing to EditProfile.
const Profile = ()=>{
     const user = useSelector((store) => store.user);

  if (!user) {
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