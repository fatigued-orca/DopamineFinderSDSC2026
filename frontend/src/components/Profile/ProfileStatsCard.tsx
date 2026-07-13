type ProfileStatsCardProps = {
  totalSpent: number;
  itemName: string;
};

export default function ProfileStatsCard({totalSpent,itemName,}:  ProfileStatsCardProps) {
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
