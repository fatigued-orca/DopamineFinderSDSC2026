import { useNavigate } from "react-router-dom";

export type Purchase = {
  id: string;
  productId: string;
  trackingNumber: string;
  name: string;
  imageURL?: string;
  date: string;
  quantity: number;
  status:
    | "Placed"
    | "Shipped"
    | "Out for Delivery"
    | "Delivered"
    | "Lost"
    | "Unknown...";
  price: number;
};

type PurchaseHistoryProps = {
  purchases: Purchase[];
  onHoverChange?: (isHovered: boolean) => void;
};

function getStatusClass(status: Purchase["status"]): string {
  switch (status) {
    case "Delivered":
      return "dpmn-badge-success";
    case "Lost":
      return "dpmn-badge-warning";
    case "Placed":
      return "dpmn-badge-highlight";
    case "Shipped":
    case "Out for Delivery":
      return "dpmn-badge-info";
    default:
      return "dpmn-badge-neutral";
  }
}

function getStatusIcon(status: Purchase["status"]): string {
  switch (status) {
    case "Delivered":
      return "✓";
    case "Lost":
      return "!";
    case "Placed":
      return "◷";
    case "Shipped":
    case "Out for Delivery":
      return "▣";
    default:
      return "?";
  }
}

export default function PurchaseHistory({ purchases, onHoverChange }: PurchaseHistoryProps) {
  const navigate = useNavigate();

  return (
    <section className="dpmn-card dpmn-card-gold dpmn-card-playful card-3 scale-small purchase-history-card"
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      <header className="purchase-history-header">
        <div>
          <h2 className="dpmn-section-title">Purchase History</h2>
          <p className="dpmn-supporting-text">Your four most recent shipment items.</p>
        </div>

        <button
          type="button"
          className="dpmn-button dpmn-button-gold dpmn-button-small"
          onClick={() => navigate("/profile/purchase-history")}
        >
          View all
          <span aria-hidden="true">→</span>
        </button>
      </header>

      {purchases.length === 0 ? (
        <div className="purchase-empty-state">
          <div className="purchase-empty-icon" aria-hidden="true">
            ★
          </div>

          <h3>No purchases yet</h3>

          <p className="dpmn-supporting-text">
            Once you buy something, your latest items will appear here.
          </p>

          <button
            type="button"
            className="dpmn-button dpmn-button-primary"
            onClick={() => navigate("/")}
          >
            Discover products
          </button>
        </div>
      ) : (
        <div className="purchase-list">
          {purchases.map((purchase) => (
            <article className="purchase-row" key={purchase.id}>
              <div className="purchase-image">
                {purchase.imageURL ? (
                  <img src={purchase.imageURL} alt={purchase.name} />
                ) : (
                  <span aria-hidden="true">?</span>
                )}
              </div>

              <div className="purchase-details">
                <h3>
                  <button
                    type="button"
                    className="purchase-product-link"
                    onClick={() => navigate(`/product/${purchase.productId}`)}
                  >
                    {purchase.name}
                  </button>
                </h3>
                <p>
                  {purchase.date}
                  <span aria-hidden="true"> · </span>
                  Quantity: {purchase.quantity}
                </p>
              </div>

              <span className={`dpmn-badge ${getStatusClass(purchase.status)}`}>
                <span aria-hidden="true">{getStatusIcon(purchase.status)}</span>
                {purchase.status}
              </span>

              <div className="purchase-actions">
                <strong>
                  {purchase.price.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  Dopums
                </strong>

                <button
                  type="button"
                  className="dpmn-button dpmn-button-outline-pink dpmn-button-small"
                  onClick={() =>
                    navigate(`/track/${purchase.trackingNumber}`, { state: { from: "profile" } })
                  }
                >
                  Track
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}