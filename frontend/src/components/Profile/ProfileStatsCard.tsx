import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type AutoFitTextProps = {
  children: string;
  className?: string;
  maximumFontSize?: number;
  minimumFontSize?: number;
};

function AutoFitText({
  children,
  className = "",
  maximumFontSize = 64,
  minimumFontSize = 16,
}: AutoFitTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLElement>(null);
  const [fontSize, setFontSize] = useState(maximumFontSize);

  const resizeText = useCallback(() => {
    const container = containerRef.current;
    const text = textRef.current;

    if (!container || !text || container.clientWidth === 0) {
      return;
    }

    let nextFontSize = maximumFontSize;
    text.style.fontSize = `${nextFontSize}px`;

    while (text.scrollWidth > container.clientWidth &&  nextFontSize > minimumFontSize) {
      nextFontSize -= 1;
      text.style.fontSize = `${nextFontSize}px`;
    }

    setFontSize(nextFontSize);
  }, [maximumFontSize, minimumFontSize]);

  useLayoutEffect(() => {
    resizeText();

    const container = containerRef.current;

    if (!container) {
      return;
    }

    const resizeObserver = new ResizeObserver(resizeText);
    resizeObserver.observe(container);
    window.addEventListener("resize", resizeText);
    void document.fonts?.ready.then(() => {resizeText();});

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", resizeText);
    };
  }, [children, resizeText]);

  return (
    <div ref={containerRef} className="auto-fit-text-container">
      <strong
        ref={textRef}
        className={className}
        style={{ fontSize: `${fontSize}px` }}
      >
        {children}
      </strong>
    </div>
  );
}

type ProfileStatsCardProps = {
  totalSpent: number;
  itemName: string;
  itemPrice: number | null;
  itemImageURL?: string;
  productId?: string;
  onHoverChange?: (isHovered: boolean) => void;
};

export default function ProfileStatsCard({
  totalSpent,
  itemName,
  itemPrice,
  itemImageURL,
  productId,
  onHoverChange
}: ProfileStatsCardProps) {
  const navigate = useNavigate();

  const formattedTotal = `${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Dopums`;

  const formattedItemPrice = itemPrice === null
      ? null : `${itemPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Dopums`;

  const hasMostExpensiveItem = Boolean(productId && itemPrice !== null);

  return (
    <article className="dpmn-card dpmn-card-padded dpmn-card-blue dpmn-card-playful card-2 profile-stats-card"
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      <section className="total-spent-panel">
        <div className="profile-stat-label">
          <span className="profile-stat-icon profile-stat-icon-lime" aria-hidden="true">
            ✦
          </span>

          <span>TOTAL SPENT</span>
        </div>

        <AutoFitText className="total-amount" maximumFontSize={64} minimumFontSize={16}>{formattedTotal}</AutoFitText>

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