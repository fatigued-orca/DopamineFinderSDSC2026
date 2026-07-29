import { useNavigate } from "react-router-dom";

type ProfileStatsCardProps = {
  totalSpent: number;
  itemName: string;
  itemPrice: number | null;
  itemImageURL?: string;
  productId?: string;
};

export default function ProfileStatsCard({
  totalSpent,
  itemName,
  itemPrice,
  itemImageURL,
  productId,
}: ProfileStatsCardProps) {
  const navigate = useNavigate();

  const formattedTotal = totalSpent.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

  const formattedItemPrice =
    itemPrice === null
      ? null
      : itemPrice.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
        });

  const hasMostExpensiveItem = Boolean(productId && itemPrice !== null);

  return (
    <article className="dpmn-card dpmn-card-padded dpmn-card-blue dpmn-card-interactive 
      dpmn-card-interactive:hover profile-stats-card">
      <section className="total-spent-panel">
        <div className="profile-stat-label">
          <span className="profile-stat-icon profile-stat-icon-lime" aria-hidden="true">
            ✦
          </span>

          <span>TOTAL SPENT</span>
        </div>

        <strong className="total-amount">{formattedTotal}</strong>

      </section>

      <section className="expensive-item-panel">
        <div className="profile-stat-label">
          <span className="profile-stat-icon profile-stat-icon-pink" aria-hidden="true">
            ☆
          </span>

          <span>MOST EXPENSIVE ITEM</span>
        </div>

        <div className="expensive-item-content">
          <div className="product-image-frame">
            {itemImageURL ? (
              <img src={itemImageURL} alt={itemName} />
            ) : (
              <span className="product-image-empty" aria-hidden="true">
                ?
              </span>
            )}
          </div>

          <div className="expensive-item-info">
            <h3>{itemName}</h3>

            {formattedItemPrice && <p className="item-price">{formattedItemPrice}</p>}

            <button
              type="button"
              className="dpmn-button dpmn-button-outline-pink dpmn-button-small"
              disabled={!hasMostExpensiveItem}
              onClick={() => {
                if (productId) {
                  navigate(`/product/${productId}`);
                }
              }}
            >
              View item
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>
    </article>
  );
}