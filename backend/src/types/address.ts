// Shared value type — not owned by any single feature. Whoever builds the
// user/profile feature decides how a full User is shaped; this is just the
// minimal shape package tracking needs to store/render a shipping destination.
export interface Address {
	// Present once persisted (Mongoose assigns it); absent on client-submitted
	// input like CreateShipmentsInput.shippingAddress that hasn't been saved yet.
	id?: string;
	line1: string;
	city: string;
	state: string;
	zip: string;
}