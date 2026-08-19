const DOPUM_BALANCE_EVENT = "dpmn:dopum-balance";

export function publishDopumBalance(balance: number): void {
  window.dispatchEvent(new CustomEvent<number>(DOPUM_BALANCE_EVENT, { detail: balance }));
}

export function subscribeToDopumBalance(listener: (balance: number) => void): () => void {
  const handleBalance = (event: Event) => listener((event as CustomEvent<number>).detail);
  window.addEventListener(DOPUM_BALANCE_EVENT, handleBalance);
  return () => window.removeEventListener(DOPUM_BALANCE_EVENT, handleBalance);
}
