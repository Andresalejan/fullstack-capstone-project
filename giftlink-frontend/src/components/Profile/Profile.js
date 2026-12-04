import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import './Profile.css'
import {urlConfig} from '../../config';
import { useAppContext } from '../../context/AuthContext';

const Profile = () => {
  const [userDetails, setUserDetails] = useState({});
 const [updatedDetails, setUpdatedDetails] = useState({});
 const {setUserName} = useAppContext();
 const [changed, setChanged] = useState("");

 const [editMode, setEditMode] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const authtoken = sessionStorage.getItem("auth-token");
    if (!authtoken) {
      navigate("/app/login");
    } else {
      fetchUserProfile();
    }
  }, [navigate]);

  const fetchUserProfile = async () => {
    try {
      const authtoken = sessionStorage.getItem("auth-token");
      const email = sessionStorage.getItem("email");
      const name=sessionStorage.getItem('name');
      if (name || authtoken) {
                const storedUserDetails = {
                  name: name,
                  email:email
                };

                setUserDetails(storedUserDetails);
                setUpdatedDetails(storedUserDetails);
              }
} catch (error) {
  console.error(error);
  // Handle error case
}
};

const handleEdit = () => {
setEditMode(true);
};

const handleInputChange = (e) => {
setUpdatedDetails({
  ...updatedDetails,
  [e.target.name]: e.target.value,
});
};

const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const authtoken = sessionStorage.getItem("auth-token");
        const email = sessionStorage.getItem("email");

        if (!authtoken || !email) {
            navigate("/app/login");
            return;
        }

        const payload = { ...updatedDetails };

        const response = await fetch(
            `${urlConfig.backendUrl}/api/auth/update`,
            {
                // Task 1: Set HTTP method
                method: "PUT",

                // Task 2: Set headers
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authtoken}`,
                    "email": email
                },

                // Task 3: Send updated user details
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json().catch(() => ({}));

        if (response.ok) {

            // Task 4: Update the name in AppContext
            setUserName(updatedDetails.name);

            // Task 5: Update name in sessionStorage
            sessionStorage.setItem("name", updatedDetails.name);

            // Store a renewed token if returned by backend
            if (data.authtoken) {
                sessionStorage.setItem("auth-token", data.authtoken);
            }

            setUserDetails(updatedDetails);
            setEditMode(false);

            setChanged("Name Changed Successfully!");

            setTimeout(() => {
                setChanged("");
                navigate("/");
            }, 1000);

        } else {
            const message = data.error ||
                data.errors?.map(err => err.msg).join(", ") ||
                "Failed to update profile";

            throw new Error(message);
        }

    } catch (e) {
        console.error("Error updating details:", e.message);
        setChanged("Error updating profile: " + e.message);
    }
};


return (
<div className="profile-container">
  {editMode ? (
<form onSubmit={handleSubmit}>
<label>
  Email
  <input
    type="email"
    name="email"
    value={userDetails.email}
    disabled // Disable the email field
  />
</label>
<label>
   Name
   <input
     type="text"
     name="name"
     value={updatedDetails.name}
     onChange={handleInputChange}
   />
</label>

<button type="submit">Save</button>
</form>
) : (
<div className="profile-details">
<h1>Hi, {userDetails.name}</h1>
<p> <b>Email:</b> {userDetails.email}</p>
<button onClick={handleEdit}>Edit</button>
<span style={{color:'green',height:'.5cm',display:'block',fontStyle:'italic',fontSize:'12px'}}>{changed}</span>
</div>
)}
</div>
);
};

export default Profile;
