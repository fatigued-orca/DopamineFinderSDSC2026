export type Purchase = {
  id: string;
  productName: string;
  status: string;
  price: number;
};

type PurchaseHistoryProps = {
  purchases: Purchase[];
};

export default function PurchaseHistory({ purchases }: PurchaseHistoryProps) {
  return (
    <section className="purchase-section">
      <div className="purchase-heading">
        <h2>Purchase History</h2>
        <button>view all</button>
      </div>

      <div className="purchase-list">
        {purchases.map((purchase) => (
          <article className="purchase-row" key={purchase.id}>
            <div className="purchase-image">▴</div>

            <div className="purchase-name">{purchase.productName}</div>

            <div className="purchase-status">Status: {purchase.status}</div>

            <div className="purchase-actions">
              <strong>${purchase.price.toFixed(2)}</strong>
              <button>track</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}