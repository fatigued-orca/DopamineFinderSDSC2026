type ProfileStatsCardProps = {
  totalSpent: number;
  itemName: string;
};

export default function ProfileStatsCard({
  totalSpent,
  itemName,
}: ProfileStatsCardProps) {
  return (
    <article className="profile-card stats-card">
      <div className="total-spent">
        <div className="card-label">
          <span className="label-icon green">●</span>
          <span>TOTAL SPENT</span>
        </div>

        <h2>${totalSpent.toLocaleString()}</h2>
      </div>

      <div className="expensive-item">
        <div className="card-label">
          <span className="label-icon pink">☆</span>
          <span>MOST EXPENSIVE ITEM</span>
        </div>

        <div className="item-preview">
          <div className="product-image-placeholder"></div>

          <div className="item-info">
            <h3>{itemName}</h3>
            <button>View item</button>
          </div>
        </div>
      </div>
    </article>
  );
}

// type ProfileStatsCardProps = {
//   totalSpent: number;
//   mostExpensiveItemName: string;
// };

// export default function ProfileStatsCard({
//   totalSpent,
//   mostExpensiveItemName,
// }: ProfileStatsCardProps) {
//   return (
//     <article className="profile-stats-card">
//       <div className="stat-block">
//         <div className="profile-circle" />
//         <p>Total Spent</p>
//         <h2>${totalSpent.toLocaleString()}</h2>
//       </div>

//       <div className="stat-block expensive-item-block">
//         <div className="profile-circle" />
//         <p>Most Expensive Item</p>

//         <div className="expensive-item-preview">
//           <div className="image-placeholder">▴</div>

//           <div className="item-lines">
//             <div>{mostExpensiveItemName}</div>
//             <div />
//             <button>view item</button>
//           </div>
//         </div>
//       </div>
//     </article>
//   );
// }