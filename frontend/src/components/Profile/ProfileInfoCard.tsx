type User = {
  initials: string;
  username: string;
  email: string;
  memberSince: string;
};

type ProfileInfoCardProps = {
  user: User;
};

export default function ProfileInfoCard({ user }: ProfileInfoCardProps) {
  return (
    <article className="profile-card info-card">
      <div className="avatar-large">{user.initials}</div>

      <div className="info-list">
        <div className="info-row">
          <div className="info-icon blue">👤</div>
          <div>
            <p>username</p>
            <strong>{user.username}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon pink">✉</div>
          <div>
            <p>email</p>
            <strong>{user.email}</strong>
          </div>
        </div>

        <div className="info-row">
          <div className="info-icon green">▣</div>
          <div>
            <p>member since</p>
            <strong>{user.memberSince}</strong>
          </div>
        </div>
      </div>
    </article>
  );
}

// // import React, {useEffect, useState} from "react";
// type User = {
//   initials: string;
//   username: string;
//   email: string;
//   memberSince: string;
// };

// type ProfileInfoCardProps = {
//   user: User;
// };

// // interface UserProfile {
// //   _id: string,
// //   userId: string,
// //   createdAt: Date,
// //   email: string,
// //   firstName: string,
// //   lastName: string,
// //   initials: string,
// //   username: string
// // }
// // export default function ProfileInfoCard({ user }: ProfileInfoCardProps) {
// //   const [profile, setProfile] = useState<UserProfile>();
// //   const [error, setError] = useState<string | null>(null);
// //   const [isLoaded, setIsLoaded] = useState<boolean>(false);
// //   useEffect(() => {
// //     const fetchProfile = async() => {
// //       try {
// //         const responce = await fetch("http://localhost:4000/api/profile/getprofile/507f1f77bcf86cd799439011");

// //         if (!responce.ok) {
// //           alert("Error");
// //           return;
// //         }

// //         const data: UserProfile = await responce.json();
// //         setProfile(data);
// //         setIsLoaded(true);
// //       } catch (err) {
// //         setError(err instanceof Error ? err.message: "Unknown error");
// //       }
// //     }
// //     fetchProfile();
// //   }, []);

// //    if (!isLoaded) {
// //     return <p>Loading profile...</p>;
// //   }
// //    return (
    

// //         <article className="profile-card info-card">
// //           <div className="avatar-large">{profile.initials}</div>

// //           <div className="info-list">
// //             <div className="info-row">
// //               <div className="info-icon blue">👤</div>
// //               <div>
// //                 <p>username</p>
// //                 <strong>{profile.username}</strong>
// //               </div>
// //             </div>

// //             <div className="info-row">
// //               <div className="info-icon pink">✉</div>
// //               <div>
// //                 <p>email</p>
// //                 <strong>{user.email}</strong>
// //               </div>
// //             </div>

// //             <div className="info-row">
// //               <div className="info-icon green">▣</div>
// //               <div>
// //                 <p>member since</p>
// //                 <strong>{user.memberSince}</strong>
// //               </div>
// //             </div>
// //           </div>
// //         </article>
      
// //   );

//   return (
//     <article className="profile-card info-card">
//       <div className="avatar-large">{user.initials}</div>

//       <div className="info-list">
//         <div className="info-row">
//           <div className="info-icon blue">👤</div>
//           <div>
//             <p>username</p>
//             <strong>{user.username}</strong>
//           </div>
//         </div>

//         <div className="info-row">
//           <div className="info-icon pink">✉</div>
//           <div>
//             <p>email</p>
//             <strong>{user.email}</strong>
//           </div>
//         </div>

//         <div className="info-row">
//           <div className="info-icon green">▣</div>
//           <div>
//             <p>member since</p>
//             <strong>{user.memberSince}</strong>
//           </div>
//         </div>
//       </div>
//     </article>
//   );
// // }


// // type ProfileInfoCardProps = {
// //   username: string;
// //   email: string;
// //   memberSince: string;
// // };

// // export default function ProfileInfoCard({
// //   username,
// //   email,
// //   memberSince,
// // }: ProfileInfoCardProps) {
// //   return (
// //     <article className="profile-info-card">
// //       <p>
// //         <span>user:</span>
// //         <strong>{username}</strong>
// //       </p>

// //       <p>
// //         <span>email:</span>
// //         <strong>{email}</strong>
// //       </p>

// //       <p>
// //         <span>member since:</span>
// //         <strong>{memberSince}</strong>
// //       </p>
// //     </article>
// //   );
// // }