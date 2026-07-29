import { Navbar } from "../components/Navbar";
import { ProductCatalog } from "../components/ProductCatalog";
import styles from "./ProductListingPage.module.css";

export function ProductListingPage() {
  return (
    <div className={styles.page}>
      <Navbar activeItem="Home" />

      <main className={styles.main}>
        <h1 className={styles.title}>Shop products</h1>
        <ProductCatalog showDepartmentFilter />
      </main>
    </div>
  );
}
