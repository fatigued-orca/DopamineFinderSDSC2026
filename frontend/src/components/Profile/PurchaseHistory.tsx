export type Purchase = {
  id: string;
  name: string;
  date: string;
  status: "Placed" | "Shipped" | "Out for Delivery" | "Delivered" | "Lost" | "Unknown..."; 
  price: number;
};

type PurchaseHistoryProps = {
  purchases: Purchase[];
};

export default function PurchaseHistory({ purchases }: PurchaseHistoryProps) {
  return (
    <section className="history-card">
      <div className="history-header">
        <h2>PURCHASE HISTORY</h2>
        <button>View all</button>
      </div>

      <div className="purchase-list">
        {purchases.map((purchase) => (
          <article className="purchase-row" key={purchase.id}>
            <div className="purchase-image"></div>

            <div className="purchase-details">
              <h3>{purchase.name}</h3>
              <p>{purchase.date}</p>
            </div>

            <span
              className={
                purchase.status === "Delivered" ? "status delivered" : purchase.status === "Lost"
                  ? "status lost" : "status transit"
              }
            >
              {purchase.status === "Delivered" ? "✓" : purchase.status === "Lost"
                  ? "☹" : "▣"}{" "}
              {purchase.status}
            </span>

            <div className="purchase-actions">
              <strong>${purchase.price.toFixed(2)}</strong>
              <button>Track</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
