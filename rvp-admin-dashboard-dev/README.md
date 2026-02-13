# Product Sale Feature - Implementation Plan

## 1. Feature Overview

### What Does "Put Product on Sale" Mean?

The "Put Product on Sale" feature allows administrators to temporarily reduce the price of products for a specified time period. When a product is on sale:

- The product displays a sale price that is lower than the regular price
- The sale has a defined start date and end date
- Users see the discounted price during the sale period
- After the sale ends, the product automatically reverts to its regular price
- The sale price applies to both regular purchases and subscription purchases (if applicable)

### High-Level Behavior

1. **Admin Action**: Admin can enable a sale for a product by:
   - Setting a sale price (must be less than regular price)
   - Setting a sale start date
   - Setting a sale end date
   - Optionally setting separate sale prices for subscription purchases

2. **Automatic Price Calculation**: 
   - During active sale period: Product displays sale price
   - Outside sale period: Product displays regular price
   - Sale status is automatically determined based on current date vs. sale dates

3. **User Experience**:
   - Products on sale show original price (struck through) and sale price
   - Sale badge/indicator on product listings
   - Percentage discount calculation displayed
   - Sale price used in cart and checkout

4. **Order Persistence**:
   - When an order is placed, the sale price at that moment is stored in the order
   - Historical orders preserve the price that was active when the order was placed

---

## 2. Existing System Analysis

### Current Database Schema

#### Products Table (`tbl_product`)
- `id`: Primary key
- `price`: float - Regular product price (legacy, may be null)
- `discount`: float - Existing discount field (percentage-based, legacy)
- `subscriptionPrice`: float - Regular subscription price
- `costPrice`: float - Cost price for regular purchases
- `subscriptionCostPrice`: float - Cost price for subscriptions
- `status`: int - Product status (0/1)
- Other fields: title, description, images, categories, etc.

#### Product Variations Table (`product_variations`)
- `id`: Primary key
- `productId`: Foreign key to products
- `price`: decimal(10,2) - **Current selling price** (this is the primary price field)
- `subscriptionPrice`: decimal(10,2) - Subscription price
- `costPrice`: decimal(10,2) - Cost price
- `subscriptionCostPrice`: decimal(10,2) - Subscription cost price
- `discount`: decimal(5,2) - Existing discount percentage (legacy)
- `cityId`: City-specific pricing
- `regionId`: Region-specific pricing
- Other fields: variantName, quantity, unit, inventory, etc.

**Key Finding**: The actual selling price is stored in `product_variations.price`, not in the main `products` table. This means sale prices need to be handled at the variant level.

#### Order Products Tables
- `tbl_normal_order_product`: Stores `productPrice` (int) and `productDiscount` (int) at time of order
- `tbl_subscribe_order_product`: Stores `productPrice` (int) and `producDiscount` (int) at time of order

**Key Finding**: Orders store the price that was active when the order was placed, ensuring historical accuracy.

### Current Admin Flow

1. **Product Creation/Editing**:
   - Admin accesses Products page (`/products`)
   - Uses Add/Edit Product modals
   - Sets price per variant (city/region specific)
   - Permission check: `checkPermission("products", "add")` or `checkPermission("products", "edit")`

2. **Permission System**:
   - Role-based access control via `admin_permissions` table
   - Permissions format: `{pageId}_{action}` (e.g., `products_add`, `products_edit`)
   - Session-based authentication with NextAuth
   - Permission verification in server actions

3. **Existing Discount System**:
   - Coupons exist at order level (not product level)
   - Coupons have: startDate, endDate, couponType (percent/fixed/freeshipping/bogo), value, minAmount
   - Product-level discount field exists but appears to be legacy/unused

### Current Frontend Behavior

1. **Product Listing**:
   - Products displayed in table format
   - Admin can filter, search, sort products
   - Edit button opens modal with product details

2. **Product Forms**:
   - Variant-based pricing (price per city/region)
   - Separate fields for: price, costPrice, subscriptionPrice, subscriptionCostPrice
   - Form validation via Zod schemas

### Current API Structure

- `GET /api/products`: List products with pagination, filtering, sorting
- `GET /api/products/[id]`: Get single product details
- Server actions: `addProduct()`, `editProduct()`, `updateProductsStatus()`

---

## 3. Database Design

### Existing Tables Involved

1. **`tbl_product`** (products table)
2. **`product_variations`** (product_variations table) - **Primary table for sale prices**
3. **`tbl_normal_order_product`** (normal-order-products table)
4. **`tbl_subscribe_order_product`** (subscription-order-products table)

### New Fields Required

#### Option A: Add Sale Fields to `product_variations` Table (Recommended)

This approach stores sale information at the variant level, which aligns with the existing architecture where prices are variant-specific.

**New Fields in `product_variations`:**

```sql
-- Sale price for regular purchases
sale_price DECIMAL(10, 2) NULL DEFAULT NULL

-- Sale price for subscription purchases  
sale_subscription_price DECIMAL(10, 2) NULL DEFAULT NULL

-- Sale start date
sale_start_date DATE NULL DEFAULT NULL

-- Sale end date
sale_end_date DATE NULL DEFAULT NULL

-- Computed/virtual field: is_on_sale (calculated based on dates)
-- This would be a computed column or application-level logic
```

**Rationale:**
- Prices are already variant-specific (city/region)
- Sale prices should also be variant-specific
- Maintains consistency with existing architecture
- Allows different sale prices per city/region if needed

#### Option B: Add Sale Fields to `tbl_product` Table (Alternative)

If sale should apply to all variants uniformly:

**New Fields in `tbl_product`:**

```sql
-- Sale price (applies to all variants)
sale_price DECIMAL(10, 2) NULL DEFAULT NULL

-- Sale subscription price
sale_subscription_price DECIMAL(10, 2) NULL DEFAULT NULL

-- Sale start date
sale_start_date DATE NULL DEFAULT NULL

-- Sale end date
sale_end_date DATE NULL DEFAULT NULL
```

**Rationale:**
- Simpler if sale applies to entire product
- Less flexible for city/region-specific sales

### Recommended Schema Changes

**Recommended: Option A (Variant-Level Sales)**

Add the following fields to `product_variations` table:

| Field Name | Type | Nullable | Default | Description |
|------------|------|----------|---------|-------------|
| `sale_price` | DECIMAL(10, 2) | YES | NULL | Sale price for regular purchases |
| `sale_subscription_price` | DECIMAL(10, 2) | YES | NULL | Sale price for subscription purchases |
| `sale_start_date` | DATE | YES | NULL | When the sale starts |
| `sale_end_date` | DATE | YES | NULL | When the sale ends |

### Data Types and Constraints

1. **Price Fields**:
   - Type: `DECIMAL(10, 2)` - Matches existing price fields
   - Nullable: YES - NULL means no sale is active
   - Validation: Sale price must be < regular price (application-level)

2. **Date Fields**:
   - Type: `DATE` - Matches existing date fields (e.g., coupon dates)
   - Nullable: YES - NULL means no sale dates set
   - Validation: `sale_end_date` must be >= `sale_start_date` (application-level)

### Relationships with Existing Tables

- **No new foreign keys required** - Sale fields are added to existing `product_variations` table
- **Relationship maintained**: `product_variations.productId` → `products.id` (existing)

### Backward Compatibility Notes

1. **Existing Products**: 
   - All existing variants will have `NULL` sale fields
   - No migration of existing data required
   - Products continue to work with regular prices

2. **Existing Orders**:
   - No changes to order tables required
   - Orders already store `productPrice` at time of order
   - Historical orders remain unchanged

3. **API Compatibility**:
   - Existing API endpoints continue to work
   - New fields are optional (nullable)
   - Frontend can gracefully handle missing sale fields

4. **Price Calculation Logic**:
   - Need to determine "effective price" based on:
     - Current date vs. sale dates
     - Whether sale fields are set
     - Whether sale is active
   - This logic should be centralized in data access layer

---

## 4. Backend Flow

### Admin Actions

#### 4.1 Create/Update Sale

**Flow:**
1. Admin navigates to Products page
2. Admin clicks "Edit" on a product
3. Admin sees sale section in edit form
4. Admin fills in:
   - Sale Price (optional)
   - Sale Subscription Price (optional)
   - Sale Start Date (required if sale price is set)
   - Sale End Date (required if sale price is set)
5. Admin clicks "Save"
6. Server action validates and saves sale data

**Server Action: `editProduct()` or new `updateProductSale()`**

**Validation Rules:**
- If `sale_price` is set, `sale_start_date` and `sale_end_date` must be set
- If `sale_subscription_price` is set, `sale_start_date` and `sale_end_date` must be set
- `sale_end_date` must be >= `sale_start_date`
- `sale_price` must be < `price` (regular price)
- `sale_subscription_price` must be < `subscriptionPrice` (regular subscription price)
- Sale dates cannot be in the past (or allow past dates for historical sales?)
- Sale price must be > 0
- Sale price cannot be >= cost price (business rule - optional)

**Business Logic:**
- Sale can be set per variant (city/region specific)
- If admin clears sale fields (sets to NULL), sale is removed
- Sale dates are inclusive (sale is active on both start and end dates)

#### 4.2 Remove Sale

**Flow:**
1. Admin edits product
2. Admin clears sale price fields or unchecks "On Sale" toggle
3. System sets all sale fields to NULL
4. Product reverts to regular price immediately

### Price Calculation Logic

#### 4.3 Effective Price Calculation

**Function: `getEffectivePrice(variant, isSubscription = false)`**

**Logic:**
```
IF sale fields are NULL:
    RETURN regular price (price or subscriptionPrice)

IF sale_start_date is NULL OR sale_end_date is NULL:
    RETURN regular price (sale is incomplete)

IF current_date < sale_start_date:
    RETURN regular price (sale hasn't started)

IF current_date > sale_end_date:
    RETURN regular price (sale has ended)

IF current_date >= sale_start_date AND current_date <= sale_end_date:
    IF isSubscription:
        RETURN sale_subscription_price (if set) OR sale_price (fallback) OR regular subscriptionPrice
    ELSE:
        RETURN sale_price OR regular price (fallback)
```

**Implementation Location:**
- Data access layer: `src/data-access/product.ts`
- Create helper function: `calculateEffectivePrice()`
- Use in: `getProducts()`, `getSingleProduct()`, API endpoints

#### 4.4 Sale Status Determination

**Function: `isProductOnSale(variant)`**

**Logic:**
```
IF sale_price IS NULL AND sale_subscription_price IS NULL:
    RETURN false

IF sale_start_date IS NULL OR sale_end_date IS NULL:
    RETURN false

IF current_date >= sale_start_date AND current_date <= sale_end_date:
    RETURN true

RETURN false
```

### Edge Cases

#### 4.5 Expired Sale
- **Scenario**: Sale end date has passed
- **Behavior**: Product automatically shows regular price
- **Implementation**: Date comparison in price calculation
- **Admin Action**: Admin can extend sale by updating `sale_end_date`

#### 4.6 Invalid Price
- **Scenario**: Admin sets sale price >= regular price
- **Behavior**: Validation error, sale not saved
- **Error Message**: "Sale price must be less than regular price"

#### 4.7 Overlapping Sales
- **Scenario**: Admin sets new sale dates that overlap with existing sale
- **Behavior**: New sale replaces old sale (single sale per variant)
- **Note**: If multiple sales are needed in future, would require separate sale table

#### 4.8 Missing Sale Dates
- **Scenario**: Admin sets sale price but forgets dates
- **Behavior**: Validation error, sale not saved
- **Error Message**: "Sale start date and end date are required when setting sale price"

#### 4.9 Past Start Date
- **Scenario**: Admin sets sale_start_date in the past
- **Behavior**: 
  - Option A: Allow (for backdating/historical sales)
  - Option B: Reject with validation error
  - **Recommendation**: Allow past dates (sale becomes active immediately)

#### 4.10 Sale Price Higher Than Cost
- **Scenario**: Sale price is set but is still higher than cost price
- **Behavior**: 
  - Option A: Allow (business decision)
  - Option B: Warning only (not blocking)
  - **Recommendation**: Warning only, don't block

#### 4.11 Variant Without Sale
- **Scenario**: Product has multiple variants, only some have sale
- **Behavior**: Each variant independently shows sale or regular price
- **Implementation**: Sale is variant-specific, no issue

---

## 5. API Design (Conceptual)

### Required Endpoints

#### 5.1 Existing Endpoints (No Changes Required)

**GET `/api/products`**
- **Current Behavior**: Returns list of products
- **New Behavior**: Returns products with sale information included
- **Response Addition**: Each product variant includes:
  - `salePrice`: number | null
  - `saleSubscriptionPrice`: number | null
  - `saleStartDate`: string | null (ISO date)
  - `saleEndDate`: string | null (ISO date)
  - `isOnSale`: boolean (computed)
  - `effectivePrice`: number (computed - sale price if active, else regular price)
  - `effectiveSubscriptionPrice`: number (computed)

**GET `/api/products/[id]`**
- **Current Behavior**: Returns single product with all variants
- **New Behavior**: Same as above, includes sale fields for each variant

#### 5.2 New Endpoint (Optional)

**PUT `/api/products/[id]/sale`** (Alternative to updating via edit product)
- **Purpose**: Dedicated endpoint for updating sale information
- **Authorization**: Requires `products_edit` permission
- **Request Body**:
```json
{
  "variantId": 123,
  "salePrice": 99.99,
  "saleSubscriptionPrice": 89.99,
  "saleStartDate": "2024-01-15",
  "saleEndDate": "2024-01-31"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Sale updated successfully"
}
```

**Note**: This endpoint is optional. Sale can be updated via existing `editProduct()` server action.

### Request & Response Structure

#### 5.3 Product List Response (Enhanced)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": 1,
        "title": "Organic Milk",
        "variants": [
          {
            "id": 101,
            "variantName": "1 Liter",
            "price": 120.00,
            "subscriptionPrice": 110.00,
            "salePrice": 99.00,
            "saleSubscriptionPrice": 89.00,
            "saleStartDate": "2024-01-15",
            "saleEndDate": "2024-01-31",
            "isOnSale": true,
            "effectivePrice": 99.00,
            "effectiveSubscriptionPrice": 89.00,
            "discountPercentage": 17.5
          }
        ]
      }
    ],
    "totalPages": 10,
    "currentPage": 1
  }
}
```

#### 5.4 Single Product Response (Enhanced)

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Organic Milk",
    "variants": [
      {
        "id": 101,
        "variantName": "1 Liter",
        "price": 120.00,
        "subscriptionPrice": 110.00,
        "salePrice": 99.00,
        "saleSubscriptionPrice": 89.00,
        "saleStartDate": "2024-01-15",
        "saleEndDate": "2024-01-31",
        "isOnSale": true,
        "effectivePrice": 99.00,
        "effectiveSubscriptionPrice": 89.00
      }
    ]
  }
}
```

### Authorization Expectations

1. **View Products**: Existing `products_view` permission (no change)
2. **Edit Sale**: Requires `products_edit` permission
3. **Add Sale**: Requires `products_edit` permission (same as editing product)

**Implementation:**
- Server actions: `checkPermission("products", "edit")` before allowing sale updates
- API routes: Verify session and permissions before processing

### Error Handling Scenarios

#### 5.5 Error Responses

**Validation Error:**
```json
{
  "success": false,
  "message": "Sale price must be less than regular price",
  "errors": {
    "salePrice": "Sale price (150.00) must be less than regular price (120.00)"
  }
}
```

**Permission Error:**
```json
{
  "success": false,
  "message": "You do not have permission to edit products"
}
```

**Invalid Date Range:**
```json
{
  "success": false,
  "message": "Sale end date must be after sale start date"
}
```

**Missing Required Fields:**
```json
{
  "success": false,
  "message": "Sale start date and end date are required when setting sale price"
}
```

---

## 6. Admin Panel Flow

### 6.1 Where Admin Will See "Put on Sale" Option

**Location**: Product Edit Modal (`/products` page → Edit Product)

**UI Placement**:
- Within the variant section of the edit product form
- After the regular price fields (price, costPrice, subscriptionPrice)
- As a collapsible section or expandable card titled "Sale Settings"

**Visual Hierarchy:**
```
Product Edit Modal
├── Basic Info (name, description, images)
├── Categories & Supplier
├── Variants Section
│   ├── Variant 1
│   │   ├── Variant Name, Quantity, Unit
│   │   ├── Price Details
│   │   │   ├── Product Price (₹)
│   │   │   ├── Cost Price (₹)
│   │   │   ├── Members Price (₹)
│   │   │   └── Subscription Prices (if applicable)
│   │   └── 🆕 Sale Settings (Collapsible)
│   │       ├── [ ] Enable Sale (Checkbox)
│   │       ├── Sale Price (₹) [enabled when checkbox checked]
│   │       ├── Sale Subscription Price (₹) [optional]
│   │       ├── Sale Start Date [date picker]
│   │       └── Sale End Date [date picker]
│   └── Variant 2 (same structure)
└── Save/Cancel Buttons
```

### 6.2 Admin UI Controls

#### Checkbox: "Enable Sale"
- **Purpose**: Toggle to show/hide sale fields
- **Behavior**: 
  - When checked: Shows sale input fields
  - When unchecked: Hides sale fields, clears sale data on save
- **Default**: Unchecked

#### Input: Sale Price (₹)
- **Type**: Number input with currency formatting
- **Placeholder**: "₹ 00.00"
- **Validation**: 
  - Required if "Enable Sale" is checked
  - Must be less than regular Product Price
  - Must be greater than 0
- **Helper Text**: "Must be less than regular price (₹{regularPrice})"

#### Input: Sale Subscription Price (₹)
- **Type**: Number input with currency formatting
- **Placeholder**: "₹ 00.00"
- **Validation**:
  - Optional (can use sale price for subscriptions if not set)
  - If set, must be less than regular Subscription Price
  - Must be greater than 0
- **Helper Text**: "Optional. If not set, sale price will be used for subscriptions."

#### Date Picker: Sale Start Date
- **Type**: Date picker component
- **Validation**:
  - Required if "Enable Sale" is checked
  - Must be <= Sale End Date
- **Default**: Today's date
- **Min Date**: Can be in the past (for immediate activation)

#### Date Picker: Sale End Date
- **Type**: Date picker component
- **Validation**:
  - Required if "Enable Sale" is checked
  - Must be >= Sale Start Date
- **Default**: 7 days from start date
- **Min Date**: Sale Start Date

### 6.3 Admin Validation Rules

**Client-Side Validation (Form Level):**
1. If "Enable Sale" is checked:
   - Sale Price is required
   - Sale Start Date is required
   - Sale End Date is required
2. Sale Price < Regular Price
3. Sale Subscription Price < Regular Subscription Price (if set)
4. Sale End Date >= Sale Start Date

**Server-Side Validation (Action Level):**
1. Permission check: `checkPermission("products", "edit")`
2. All client-side validations re-checked
3. Database constraints (if any)
4. Business rule validations

**Real-Time Feedback:**
- Show validation errors below each field
- Disable "Save" button if validation fails
- Show discount percentage preview: "Save 17.5%"

### 6.4 Admin Success & Failure Flows

#### Success Flow:
1. Admin fills sale fields and clicks "Save"
2. Form validates (client-side)
3. Server action processes request
4. Success toast: "Product sale updated successfully"
5. Product list refreshes
6. Sale badge appears on product in list (if active)

#### Failure Flow - Validation Error:
1. Admin enters invalid data (e.g., sale price > regular price)
2. Client-side validation shows error immediately
3. Error message: "Sale price must be less than regular price (₹120.00)"
4. "Save" button remains disabled
5. Admin corrects the error
6. Error clears, "Save" button enables

#### Failure Flow - Permission Error:
1. Admin without permission tries to edit sale
2. Server returns permission error
3. Error toast: "You do not have permission to edit products"
4. Form remains in current state (no changes saved)

#### Failure Flow - Server Error:
1. Admin saves sale, but database error occurs
2. Error toast: "Failed to update product sale. Please try again."
3. Form remains in current state
4. Error logged on server for debugging

### 6.5 Additional Admin Features

#### Sale Status Indicator:
- In product list table, show badge/indicator:
  - "On Sale" (green) - if sale is currently active
  - "Sale Scheduled" (yellow) - if sale starts in future
  - "Sale Ended" (gray) - if sale has ended
  - No badge - if no sale set

#### Quick Actions:
- "Remove Sale" button in product list (if sale exists)
- Bulk remove sale for multiple products (optional)

---

## 7. Frontend User Experience

### 7.1 How Sale Products Appear to Users

**Note**: This documentation assumes there is a customer-facing frontend (separate from admin panel). The admin panel is for managing sales, but users see the sale prices on the customer website/app.

#### Product Listing Page:

**Visual Elements:**
1. **Sale Badge**: 
   - Red/orange badge with "SALE" or "X% OFF" text
   - Positioned on product card (top-right corner)
   - Only visible when product is currently on sale

2. **Price Display**:
   - Original price: Struck through, gray color (e.g., ~~₹120.00~~)
   - Sale price: Larger, bold, prominent color (e.g., **₹99.00**)
   - Discount percentage: Small text below price (e.g., "Save 17.5%")

3. **Product Card Layout**:
```
┌─────────────────────┐
│  [SALE BADGE]       │
│  ┌───────────────┐  │
│  │ Product Image │  │
│  └───────────────┘  │
│  Product Title      │
│  ~~₹120.00~~       │
│  ₹99.00            │
│  Save 17.5%        │
│  [Add to Cart]     │
└─────────────────────┘
```

#### Product Detail Page:

**Visual Elements:**
1. **Sale Banner**: 
   - Prominent banner at top: "Limited Time Offer - X% OFF"
   - Countdown timer (optional): "Sale ends in 2 days"

2. **Price Section**:
   - Large, prominent sale price
   - Original price struck through
   - Discount amount and percentage clearly displayed
   - Price breakdown:
     ```
     Regular Price:     ₹120.00
     Sale Price:        ₹99.00
     You Save:          ₹21.00 (17.5%)
     ```

3. **Variant Selection**:
   - If multiple variants, each shows its own sale status
   - Variant with sale shows sale badge
   - Variant without sale shows regular price

### 7.2 UI Behavior

#### Strike-Through Price:
- **Implementation**: CSS `text-decoration: line-through`
- **Styling**: Gray color, smaller font size
- **Condition**: Only show if `isOnSale === true` AND `salePrice < price`

#### Sale Badge:
- **Text Options**: 
  - "SALE"
  - "X% OFF" (calculated: `((price - salePrice) / price) * 100`)
  - "Limited Time"
- **Styling**: 
  - Background: Red/orange gradient
  - Text: White, bold
  - Position: Absolute positioning on product card
- **Visibility**: Only when `isOnSale === true`

#### Percentage Off Calculation:
```javascript
discountPercentage = ((regularPrice - salePrice) / regularPrice) * 100
displayText = `Save ${discountPercentage.toFixed(1)}%`
```

### 7.3 Product Listing Page Behavior

**Filtering:**
- Add filter: "On Sale" checkbox
- When checked: Show only products that are currently on sale
- Filter applies to all variants (if any variant is on sale, product appears)

**Sorting:**
- Add sort option: "Price: Low to High" (uses effective price)
- Add sort option: "Discount: Highest First"
- Sale products may appear higher in default sort (business decision)

**Pagination:**
- No changes required
- Sale status calculated per page load

### 7.4 Product Detail Page Behavior

**Price Display:**
- Show effective price (sale price if active, else regular price)
- Show original price if on sale
- Update price if variant selection changes (if variants have different sale status)

**Add to Cart:**
- Cart uses effective price (sale price if active)
- Cart item stores: `unitPrice: effectivePrice`, `originalPrice: regularPrice`, `isOnSale: true`

**Subscription Option:**
- If product supports subscription:
  - Show subscription price (effective subscription price)
  - If on sale: Show both regular and sale subscription prices
  - Apply sale subscription price if set, else use sale price

### 7.5 Cart and Checkout Price Handling

#### Cart Page:
- Display effective price (sale price if active)
- Show original price struck through if on sale
- Show "You Save" amount per item
- Calculate total using effective prices

**Cart Item Display:**
```
Product Name
Variant: 1 Liter
~~₹120.00~~  ₹99.00
Quantity: 2
Subtotal: ₹198.00
You Save: ₹42.00
```

#### Checkout Page:
- Same price display as cart
- Order summary shows:
  - Subtotal (using effective prices)
  - Discount from sales (if any)
  - Coupon discount (if applied)
  - Delivery charges
  - Total

**Important**: Sale price is "locked in" at checkout. If sale ends while user is checking out, they still get sale price.

#### Order Confirmation:
- Show final prices (sale prices if applicable)
- Email confirmation includes sale prices
- Invoice shows sale prices

---

## 8. Order & Pricing Impact

### 8.1 How Sale Price Affects Cart

**Cart Calculation:**
- Cart stores `unitPrice` = effective price at time item is added
- If sale is active: `unitPrice = salePrice`
- If sale is not active: `unitPrice = regularPrice`
- Cart total = sum of (`unitPrice * quantity`) for all items

**Cart Item Data Structure:**
```javascript
{
  productId: 1,
  variantId: 101,
  quantity: 2,
  unitPrice: 99.00,        // Effective price (sale price)
  originalPrice: 120.00,    // Regular price (for display)
  isOnSale: true,           // Sale status at time of add
  salePrice: 99.00,         // Sale price (if applicable)
  regularPrice: 120.00      // Regular price
}
```

**Edge Case - Sale Ends While in Cart:**
- **Option A**: Keep sale price (price locked when added to cart)
- **Option B**: Update to regular price (real-time price)
- **Recommendation**: Option A (price locked) - better UX, prevents confusion

### 8.2 How Sale Price Affects Checkout

**Checkout Process:**
1. User proceeds to checkout
2. System calculates totals using cart item prices (already locked)
3. Sale price is preserved even if sale ends during checkout
4. Order is created with sale price

**Checkout Total Calculation:**
```
Subtotal = sum(cartItem.unitPrice * cartItem.quantity)
Coupon Discount = (if coupon applied)
Delivery Charges = (calculated)
Total = Subtotal - Coupon Discount + Delivery Charges
```

### 8.3 How Sale Price Affects Order Records

**Order Creation:**
- When order is placed, system stores the price that was active at that moment
- Order product table stores: `productPrice` = effective price (sale price if active)
- Order product table stores: `productDiscount` = discount amount (regularPrice - salePrice)

**Normal Order Products Table (`tbl_normal_order_product`):**
- `productPrice`: int - Stores effective price (sale price if sale was active)
- `productDiscount`: int - Stores discount amount (0 if no sale, or regularPrice - salePrice)

**Example:**
```
Regular Price: ₹120.00
Sale Price: ₹99.00
Order placed during sale:

productPrice = 99 (sale price stored)
productDiscount = 21 (120 - 99)
```

**Historical Accuracy:**
- Orders preserve the price that was active when order was placed
- If sale ends, future orders use regular price
- Past orders still show sale price (historical record)

### 8.4 Invoice Generation

**Invoice Display:**
- Show item prices as stored in order (sale prices if applicable)
- Show discount line item if sale was active:
  ```
  Item: Organic Milk (1 Liter)
  Quantity: 2
  Unit Price: ₹99.00
  Subtotal: ₹198.00
  Sale Discount: -₹42.00 (2 × ₹21.00)
  Item Total: ₹198.00
  ```
- Or show as:
  ```
  Item: Organic Milk (1 Liter)
  Regular Price: ₹120.00
  Sale Price: ₹99.00
  Quantity: 2
  Subtotal: ₹198.00
  ```

**Invoice Calculation:**
- Use `productPrice` from order (already stored)
- Calculate discount: `productDiscount * quantity`
- Total = sum of (`productPrice * quantity`) for all items

### 8.5 What Price Gets Stored in Orders

**Summary:**
- **Stored Price**: Effective price at time of order (sale price if sale was active, else regular price)
- **Stored Discount**: Discount amount (regularPrice - salePrice) if sale was active, else 0
- **Price Source**: From `product_variations.price` or `product_variations.sale_price` (depending on sale status)
- **Persistence**: Once stored in order, price never changes (historical record)

**Data Flow:**
```
User adds to cart → Cart stores effective price
User checks out → Order created with cart prices
Order saved → productPrice = effective price, productDiscount = discount amount
Sale ends → Future orders use regular price, past orders unchanged
```

---

## 9. Security & Authorization

### 9.1 How to Ensure Only ADMIN Can Modify Sale Data

#### Server-Side Authorization:

**Permission Check in Server Actions:**
```typescript
// In editProduct() or updateProductSale() server action
await checkPermission("products", "edit");
```

**Implementation:**
- All product edit operations already check `products_edit` permission
- Sale updates go through same `editProduct()` action
- No additional permission check needed (reuses existing)

**API Route Authorization:**
- If new API endpoint is created (`PUT /api/products/[id]/sale`):
  - Verify session: `await verifySession()`
  - Check permission: `await checkPermission("products", "edit")`
  - Return 403 if unauthorized

#### Client-Side UI Protection:

**Conditional Rendering:**
- Sale section in edit form only visible if user has `products_edit` permission
- "Remove Sale" button only visible if user has `products_edit` permission
- Permission check: `await hasPermission("products", "edit")`

**Note**: Client-side checks are for UX only. Server-side checks are mandatory for security.

### 9.2 What Happens If Non-Admin Tries to Access Admin Sale APIs

#### Scenario 1: Non-Admin User (No Permission)

**Request**: `PUT /api/products/1/sale` (if endpoint exists)

**Response:**
```json
{
  "success": false,
  "message": "You do not have permission to edit products",
  "error": "FORBIDDEN"
}
```
**HTTP Status**: 403 Forbidden

#### Scenario 2: Unauthenticated User

**Request**: `PUT /api/products/1/sale` (no session)

**Response:**
```json
{
  "success": false,
  "message": "Unauthorized",
  "error": "UNAUTHORIZED"
}
```
**HTTP Status**: 401 Unauthorized

#### Scenario 3: Direct Database Access

**Protection**: 
- Database credentials not exposed to frontend
- All database access through server actions/API routes
- Server actions verify permissions before database operations

### 9.3 Data Integrity Concerns

#### Price Validation:
- **Constraint**: Sale price must be < regular price
- **Enforcement**: Application-level validation (server-side)
- **Database**: No CHECK constraint (application handles it)
- **Risk**: If validation bypassed, invalid data could be stored
- **Mitigation**: Strong server-side validation, consider database triggers (optional)

#### Date Validation:
- **Constraint**: `sale_end_date >= sale_start_date`
- **Enforcement**: Application-level validation
- **Risk**: Invalid date ranges if validation bypassed
- **Mitigation**: Server-side validation, consider database CHECK constraint

#### Concurrent Updates:
- **Scenario**: Two admins edit same product sale simultaneously
- **Risk**: Last write wins, may overwrite changes
- **Mitigation**: 
  - Optimistic locking (version field) - optional
  - Last-modified timestamp tracking
  - Admin notification if conflict detected

#### Sale Price Consistency:
- **Scenario**: Admin updates regular price, but sale price becomes invalid
- **Risk**: Sale price could be >= new regular price
- **Mitigation**: 
  - Validation on regular price update: If sale exists, ensure sale price < new regular price
  - Or: Clear sale if regular price becomes <= sale price

#### Historical Order Integrity:
- **Protection**: Orders store prices at time of order
- **Risk**: None - orders are immutable (prices don't change after order creation)

---

## 10. Non-Functional Considerations

### 10.1 Performance

#### Database Queries:

**Impact:**
- Additional fields in `product_variations` table (4 new fields)
- Price calculation requires date comparison (current date vs. sale dates)
- Queries may need to compute `isOnSale` and `effectivePrice` for each variant

**Optimization Strategies:**
1. **Indexing**:
   - Add index on `sale_start_date` and `sale_end_date` for date range queries
   - Composite index: `(sale_start_date, sale_end_date)` for active sale lookups
   - Index on `sale_price` if filtering by sale price is needed

2. **Computed Fields**:
   - Calculate `isOnSale` and `effectivePrice` in application layer (not database)
   - Cache results if needed (Redis/Memcached for high traffic)

3. **Query Optimization**:
   - Use `CASE` statements in SQL for effective price calculation
   - Or calculate in application after fetching data
   - Batch process sale status for multiple products

**Example Query Optimization:**
```sql
-- Calculate effective price in query (optional)
SELECT 
  id,
  price,
  sale_price,
  sale_start_date,
  sale_end_date,
  CASE 
    WHEN sale_price IS NOT NULL 
      AND CURDATE() >= sale_start_date 
      AND CURDATE() <= sale_end_date 
    THEN sale_price
    ELSE price
  END AS effective_price
FROM product_variations
```

#### Frontend Performance:

**Impact:**
- Additional fields in API responses (minimal)
- Price calculation on frontend (if done client-side)
- Sale badge rendering for many products

**Optimization:**
- Calculate `effectivePrice` on backend, send to frontend
- Use React memoization for product cards
- Lazy load sale badges if needed

### 10.2 SEO Impact

#### Product Pages:

**Structured Data (Schema.org):**
- Add `offers` with `price` and `priceValidUntil` for sale products
- Example:
```json
{
  "@type": "Product",
  "name": "Organic Milk",
  "offers": {
    "@type": "Offer",
    "price": "99.00",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock",
    "priceValidUntil": "2024-01-31"
  }
}
```

**Meta Tags:**
- Update meta description to include sale information if active
- Example: "Organic Milk - Now ₹99 (Was ₹120) - Limited Time Offer"

**URLs:**
- No URL changes required
- Sale status doesn't affect product URLs

### 10.3 Caching Considerations

#### API Response Caching:

**Challenge**: Sale status changes based on current date, so cached responses may become stale

**Strategy:**
1. **Short TTL**: Cache product list for 5-15 minutes
2. **Cache Invalidation**: Invalidate cache when admin updates sale
3. **Date-Based Cache Keys**: Include date in cache key (e.g., `products_2024-01-15`)
4. **Selective Caching**: Don't cache sale-specific queries, or cache with very short TTL

**Implementation:**
- Use Next.js revalidation: `revalidatePath("/api/products")` after sale update
- Or use time-based revalidation: `revalidate: 300` (5 minutes)

#### Frontend Caching:

**React Query / TanStack Query:**
- Set `staleTime` to 5 minutes for product queries
- Invalidate queries when sale is updated
- Use `refetchOnWindowFocus: false` to prevent unnecessary refetches

### 10.4 Future Extensibility

#### Flash Sales:
- **Current Design**: Supports time-bound sales
- **Extension**: Add `saleType` field: `"regular" | "flash"`
- **Flash Sale Features**: 
  - Countdown timer
  - Limited quantity
  - Special badge/indicator

#### Coupons Integration:
- **Current**: Coupons are order-level
- **Future**: Could combine product sale + coupon (stack discounts)
- **Consideration**: Ensure sale price and coupon don't conflict
- **Business Rule**: Apply coupon to sale price (not regular price)

#### Category-Level Sales:
- **Current**: Sale is product/variant-specific
- **Future**: Add category-level sale (all products in category on sale)
- **Extension**: 
  - New table: `category_sales`
  - Priority: Product sale > Category sale > Regular price
  - Admin UI: Category sale management page

#### Percentage-Based Sales:
- **Current**: Fixed sale price
- **Future**: Support percentage discount (e.g., "20% off")
- **Extension**: 
  - Add `saleType`: `"fixed" | "percentage"`
  - If percentage: `salePrice = regularPrice * (1 - discountPercentage)`
  - Admin UI: Toggle between fixed price and percentage

#### Multi-Tier Sales:
- **Current**: Single sa