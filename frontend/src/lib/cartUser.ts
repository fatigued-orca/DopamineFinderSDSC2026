const CART_USER_ID_KEY = "dpmn-cart-user-id";

function makeObjectIdLikeValue(): string {
  const chars = "0123456789abcdef";
  let value = "";

  for (let index = 0; index < 24; index += 1) {
    value += chars[Math.floor(Math.random() * chars.length)];
  }

  return value;
}

export function getCartUserId(): string {
  const existingId = localStorage.getItem(CART_USER_ID_KEY);

  if (existingId) {
    return existingId;
  }

  const userId = makeObjectIdLikeValue();
  localStorage.setItem(CART_USER_ID_KEY, userId);
  return userId;
}
