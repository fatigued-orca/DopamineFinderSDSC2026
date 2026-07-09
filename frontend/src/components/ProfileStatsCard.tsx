type ProfileStatsCardProps = {
  totalSpent: number;
  mostExpensiveItemName: string;
};

export default function ProfileStatsCard({
  totalSpent,
  mostExpensiveItemName,
}: ProfileStatsCardProps) {
  return (
    <article className="profile-stats-card">
      <div className="stat-block">
        <div className="profile-circle" />
        <p>Total Spent</p>
        <h2>${totalSpent.toLocaleString()}</h2>
      </div>

      <div className="stat-block expensive-item-block">
        <div className="profile-circle" />
        <p>Most Expensive Item</p>

        <div className="expensive-item-preview">
          <div className="image-placeholder">▴</div>

          <div className="item-lines">
            <div>{mostExpensiveItemName}</div>
            <div />
            <button>view item</button>
          </div>
        </div>
      </div>
    </article>
  );
}