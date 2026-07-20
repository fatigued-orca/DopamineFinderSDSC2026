import { useNavigate } from "react-router-dom";

export type Purchase = {
  id: string;
  trackingNumber: string;
  name: string;
  imageURL?: string;
  date: string;
  quantity: number;
  status: "Placed" | "Shipped" | "Out for Delivery" | "Delivered" | "Lost" | "Unknown..."; 
  price: number;
};

type PurchaseHistoryProps = {
  purchases: Purchase[];
  userId: string;
};

export default function PurchaseHistory({ purchases, userId }: PurchaseHistoryProps) {
  const navigate = useNavigate();
  return (
    <section className="history-card">
      <div className="history-header">
        <h2>PURCHASE HISTORY</h2>
        <button type="button" onClick = 
          {() => navigate( `/profile/${userId}/purchase-history`)}>View all</button>
      </div>

      <div className="purchase-list">
        {purchases.map((purchase) => (
          <article className="purchase-row" key={purchase.id}>
            <div className="purchase-image">
              {purchase.imageURL && (
                <img
                  src={purchase.imageURL}
                  alt={purchase.name}
                />
              )}
            </div>

            <div className="purchase-details">
              <h3>{purchase.name}</h3>
              <p>{purchase.date} · Quantity: {purchase.quantity}</p>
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
              <button type="button" onClick={() => navigate(`/track/${purchase.trackingNumber}`)}>
                Track
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
