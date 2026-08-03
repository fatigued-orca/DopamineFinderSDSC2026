import { Types } from 'mongoose';
import { CartModel } from '../models/cart';

// Called right after a guest logs in/registers so items they added under
// their guest cart id aren't silently lost once checkout starts requiring a
// real account. No-op if either id isn't a valid cart key or there's nothing
// to merge.
export async function mergeGuestCartIntoUserCart(guestId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(guestId) || !Types.ObjectId.isValid(userId) || guestId === userId) {
        return;
    }

    const guestCart = await CartModel.findOne({ userId: new Types.ObjectId(guestId) }).exec();

    if (!guestCart || guestCart.items.length === 0) {
        return;
    }

    const userObjectId = new Types.ObjectId(userId);
    const userCart =
        (await CartModel.findOne({ userId: userObjectId }).exec()) ??
        (await CartModel.create({ userId: userObjectId, items: [] }));

    for (const guestItem of guestCart.items) {
        const existingItem = userCart.items.find((item) => item.productId.equals(guestItem.productId));

        if (existingItem) {
            existingItem.quantity += guestItem.quantity;
            existingItem.updatedAt = new Date();
        } else {
            userCart.items.push({
                productId: guestItem.productId,
                name: guestItem.name,
                price: guestItem.price,
                listingImageURL: guestItem.listingImageURL,
                quantity: guestItem.quantity,
                addedAt: guestItem.addedAt,
                updatedAt: new Date(),
            });
        }
    }

    await userCart.save();
    await CartModel.deleteOne({ _id: guestCart._id }).exec();
}
