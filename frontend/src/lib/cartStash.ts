import { addCartItem } from "../api/cart";
import type { CartView } from "../types/cart";

// "Add as Gift" clears the cart so the gift flow only ever deals with the
// one item being gifted (see ProductViewPage.handleAddAsGift). Whatever was
// in the cart before that gets stashed here first, and restored once the
// gift flow is done — either right after its checkout succeeds, or as a
// safety net whenever the user next visits their real cart, in case they
// abandoned the gift flow instead of finishing it.
const CART_STASH_KEY = "dpmn_stashed_cart";

interface StashedCartItem {
  productId: string;
  quantity: number;
}

export function stashCartItemsIfAbsent(items: StashedCartItem[]): void {
  try {
    if (sessionStorage.getItem(CART_STASH_KEY) !== null) {
      // A stash already exists from an earlier, still-unfinished gift flow —
      // the current cart is just that flow's leftover single gift item, not
      // the user's real cart, so don't let it clobber the original stash.
      return;
    }

    if (items.length === 0) {
      return;
    }

    sessionStorage.setItem(CART_STASH_KEY, JSON.stringify(items));
  } catch {
    // sessionStorage unavailable (e.g. private browsing) — the stash is a
    // convenience, not a requirement, so just skip it silently.
  }
}

function takeStashedCartItems(): StashedCartItem[] {
  try {
    const raw = sessionStorage.getItem(CART_STASH_KEY);
    if (!raw) return [];
    sessionStorage.removeItem(CART_STASH_KEY);
    return JSON.parse(raw) as StashedCartItem[];
  } catch {
    return [];
  }
}

// Re-adds every stashed item on top of whatever's currently in the cart.
// Returns the resulting cart, or null if there was nothing stashed.
export async function restoreStashedCartItems(): Promise<CartView | null> {
  const items = takeStashedCartItems();
  if (items.length === 0) {
    return null;
  }

  let latestCart: CartView | null = null;

  for (const item of items) {
    try {
      const result = await addCartItem(item.productId, item.quantity);
      latestCart = result.cart;
    } catch {
      // Skip items that fail to re-add (e.g. the product was removed since)
      // rather than aborting the rest of the restore.
    }
  }

  return latestCart;
}
