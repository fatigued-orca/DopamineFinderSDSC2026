# Scavenger Hunt Integration

This document explains how to integrate the scavenger hunt feature with the existing product database by adding hints to products.

## Changes Made

1. **Product Model Update**: Added a new `hint` field to the Product model
2. **Type Definitions**: Updated type definitions to include the hint field in responses
3. **Product Services**: Modified updateProduct function to handle hint updates
4. **Hint Pipeline**: Created a script to connect manually inputted hints to products

## How to Use the Hint Pipeline

### 1. Update Hints by Product ID

To update hints using product IDs:

```bash
npm run update-hints by-id
```

This will read from `backend/src/scripts/product_hints.json` which should contain an array of objects with:
- `productId`: The MongoDB ID of the product
- `hint`: The hint text to be added

Example format:
```json
[
  {
    "productId": "650f12345678901234567890",
    "hint": "This product is a beauty item that helps enhance your natural look"
  },
  {
    "productId": "650f12345678901234567891",
    "hint": "This is a popular electronic item with advanced features"
  }
]
```

### 2. Update Hints by Product Name

To update hints using product names:

```bash
npm run update-hints by-name
```

This will read from `backend/src/scripts/product_hints_by_name.json` which should contain an object mapping:
- Keys: Product names (exact matches)
- Values: Hint text to be added

Example format:
```json
{
  "Essence Mascara Lash Princess": "This product is a beauty item that helps enhance your natural look",
  "Eyeshadow Palette with Mirror": "This is a popular beauty item perfect for creating stunning eye looks"
}
```

## Testing the Integration

You can test that the hint field works correctly:

```bash
npm run test-hint-field
```

This will create a test product with a hint, verify it's stored correctly, and then clean up.

## Database Migration

The database migration is handled automatically when you run the update scripts. The new `hint` field will be added to all existing products that don't have it yet, and any new products created will include this field.

## Best Practices

1. Keep hints concise (under 500 characters)
2. Make hints relevant to the product's features or characteristics
3. Ensure hint text is appropriate for all users
4. Test the hint functionality before deploying to production

## Example Usage

To add hints to your existing products:

1. Create a `product_hints.json` file in `backend/src/scripts/` with your product IDs and hints
2. Run: `npm run update-hints by-id`
3. Or create a `product_hints_by_name.json` file with product names and hints
4. Run: `npm run update-hints by-name`