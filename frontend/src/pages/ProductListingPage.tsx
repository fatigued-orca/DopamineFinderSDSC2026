import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { BackgroundStickers } from "../components/BackgroundStickers";
import { ProductCatalog } from "../components/ProductCatalog";
import styles from "./ProductListingPage.module.css";

export function ProductListingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [hoveredCardColor, setHoveredCardColor] = useState<string | null>(null);

  // React Router gives the initial history entry (a fresh page load or a
  // typed/shared URL) the key "default" — any other key means the user
  // navigated here from somewhere else in the app, so going back one step
  // in history returns them to wherever that was. This page is linked from
  // many places (navbar, home, category tiles, footer), so there's no
  // single fixed origin to name the way other "Back to X" links can.
  const canGoBack = location.key !== "default";

  return (
    <div className={styles.page}>
      <BackgroundStickers isDark={false} showSky hoverColor={hoveredCardColor}>
        <Navbar activeItem="Home" />

        <main className={styles.main}>
          {canGoBack && (
            <button type="button" className={styles.backLink} onClick={() => navigate(-1)}>
              <span aria-hidden="true">←</span>
              Back
            </button>
          )}

          <h1 className={`${styles.title} dpmn-page-title`}>Shop Products</h1>
          <ProductCatalog showDepartmentFilter onHoverColorChange={setHoveredCardColor} />
        </main>
      </BackgroundStickers>
    </div>
  );
}
