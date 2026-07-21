import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type ProfileStatsCardProps = {
  totalSpent: number;
  itemName: string;
  itemPrice: number | null;
  itemImageURL?: string;
  productId?: string;
};

export default function ProfileStatsCard({ totalSpent, itemName, itemPrice, itemImageURL, productId }: ProfileStatsCardProps) {
  const navigate = useNavigate();
  const formattedTotal = totalSpent.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

  const totalRef = useRef<HTMLHeadingElement>(null);
  const [totalFontSize, setTotalFontSize] = useState(42);

  useEffect(() => {
    const element = totalRef.current;
    if (!element) {
      return;
    }
    const resizeTotal = () => {
      let fontSize = 42;
      element.style.fontSize = `${fontSize}px`;

      while (
        element.scrollWidth > element.clientWidth &&
        fontSize > 18
      ) {
        fontSize -= 1;
        element.style.fontSize = `${fontSize}px`;
      }

      setTotalFontSize(fontSize);
    };
    resizeTotal();
    window.addEventListener("resize", resizeTotal);
    return () => {
      window.removeEventListener("resize", resizeTotal);
    };
  }, [formattedTotal]);

  return (
    <article className="profile-card stats-card">
      <div className="total-spent">
        <div className="card-label">
          <span className="label-icon green">●</span>
          <span>TOTAL SPENT</span>
        </div>

        <h2
          ref={totalRef}
          className="total-amount"
          style={{ fontSize: `${totalFontSize}px` }}
        >
          {formattedTotal}
        </h2>
        
      </div>

      <div className="expensive-item">
        <div className="card-label">
          <span className="label-icon pink">☆</span>
          <span>MOST EXPENSIVE ITEM</span>
        </div>

        <div className="item-preview">
          <div className="product-image-placeholder">
            {itemImageURL && (
              <img
                src={itemImageURL}
                alt={itemName}
              />
            )}
          </div>

          <div className="item-info">
            <h3>{itemName}</h3>

            {itemPrice !== null && (
              <p className="item-price">
                {itemPrice.toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                })}
              </p>
            )}

            <button type="button" disabled={!productId} onClick={() => {
              if (productId) {
                navigate(`/products/${productId}`);
              }
            }}>
              View item
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}