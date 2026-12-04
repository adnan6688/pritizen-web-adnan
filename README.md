This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Browser-only commerce demo

The checkout, customer reviews, order tracking, and `/admin` store workspace are browser-only prototypes. Products, categories, orders, reviews, and payment screenshots are stored in the current browser's local storage; they are not sent to the store or shared between devices. Admin routes require a Firebase account with the `admin` or `subadmin` role, but the browser-only data workflow must not be used for real customer data.

## Authentication route protection

`/orders` and `/profile` require a signed-in Firebase user. `/admin` and `/manage-orders` additionally require the user's `role` in `users/{uid}` to be `admin` or `subadmin`. New accounts are assigned the `user` role. Firestore security rules must prevent users from changing their own role; route protection does not replace rules for protecting Firebase data.

The server session cookie uses Firebase Admin credentials. Configure these server-only variables in `.env.local` (or use `GOOGLE_APPLICATION_CREDENTIALS` for Application Default Credentials):

```env
FIREBASE_ADMIN_PROJECT_ID=your-firebase-project-id
FIREBASE_ADMIN_CLIENT_EMAIL=your-service-account-email
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Never expose the service-account private key through a `NEXT_PUBLIC_` variable or commit it to source control.

The admin workspace can manage product images and typed specifications (text, textarea, or dropdown with comma-separated product-specific choices), along with categories (including category images shown on the homepage) and image-free subcategories, stock, paginated product/customer/order tables, order statuses, review approvals, and demo sales. Text and textarea values display as product details; customers choose dropdown values and a product photo on the product page, and those selections follow items into carts and orders. Customers can optionally add a compressed design/reference image to each cart item; it is shown in the admin order details and My Orders. Orders have Request, Approved, Delivered, and Rejected states and reduce local stock when placed; rejecting an order restores it. Reviews can be submitted only for delivered products and appear publicly only after approval.

Checkout charges ৳80 for Dhaka district and ৳150 for other districts. Every order requires advance payment of the delivery fee. For cash-on-delivery, the product subtotal is payable on delivery; other payment methods pay the full order total in advance. These are demo records only: localStorage data is not shared with the store or between browsers, and payments are not processed or verified. Do not use this browser-only workflow to accept real customer orders or payment proofs; connect an authenticated shared backend and payment provider first.

To display a merchant payment number in checkout, set `NEXT_PUBLIC_MERCHANT_PAYMENT_NUMBER` in `.env.local` and restart the development server. This only displays the number; it does not process or verify payments. Connect an authenticated backend and payment provider before accepting real orders.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
