# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?

Imperative UI need to be done step-by-step DOM commands to manually update the page when a change occur. However, declarative UI allow the UI to look like based on its current state because it apply the necessary DOM updates automatically.

2. Why must a component name start with a capital letter?
Capital letter allow Reach to distinguish custom components from standard tags. If a tag starts with a lowercase, React will treat it as a built-in HTML element.

3. What does a fragment <>...</> do, and why not just use a <div>?
A fragment allow to group multiple element without adding an extra node to the DOM tree. Fragments disappears in the rendered HTML output

4. Name one benefit of splitting the UI into small components.
Helps to increase reusability and maintainablity. It also help to build, test and debug in isolated pieces across the app.

# Week 6 reflection

Answer each question in 1–3 sentences, in your own words.

1.  Explain, step by step, what happens from the moment you click 
Place order until the new order appears on your Orders page. 
Name the functions in your own code that run, and say why you 
never call setOrders yourself

On Click: Submitting CheckoutForm triggers the handleSubmit, which check the fields and calls handlePlaceOrder in CartPage.jsx. handlePlaceOrder awaits placeOrders(user,cart,details) in orders.js. VendorId then groups the cart items and commits Firestore writeBatch to create documents in the orders collection with status: 'Received' and serverTimestamp()

Live Update: Once it is commited, CartPage runs clearCart() and calls navigate('/orders'). When OrdersPage mounts, useMyOrders invokes subscribeToMyOrders().

Why is it not manual?: Firestore's onSnapshot automatically detects the new order document matching where('studentUid', '==', uid) and fires its callabkc, which cals setOrders(data).

2. Why is orders a top-level collection, and why does each order 
copy vendorName and each item’s name and price instead of 
storing only IDs?

Why its top-level: Placing orders at the root instead of nesting it let both studetns and vendors query their releveant orders directyl without complex collection-group or permission conflicts

Denormalisation: An order is historial recipt of a past transaction. If a vendor later changes a dish's price, renames a menu or delets it from their menu collection, existing orders must still display the exact price and item name the student agreed at the checkout. Henceh copying vendorName avoids extra database reads every time the orders page renders


3. Your personal feature: which Firestore path and fields hold its 
data, and which line of your code reads it? Paste that line.

Firestore path and fields: vendors/{vendorId}/menu/{itemId} using the boolean field special:true and the Firestore Timestamp field specialEndsAt

Code line that reads it:
const q = query(collectionGroup(db, 'menu'), where('special', '==', true))

# Week 7 reflection

1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which 
condition stops everyone else.

match /menu/{itemId} {
  allow read: if true;
  allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}

This rule protects every item inside a vendor's menu subcollection. The first line (allow read: if true;) lets users logged in or not to browse menu items on the site. The second line (allow write:) controls creating, updating, and deleting items, which includes changing prices or daily specials. It only allows the write if isAdmin() is true, or if the user is signed in (signedIn()) and their UID matches the shop's ownerUid fetched by vendorOwner(vendorId). Any student or unauthenticated user fails both checks, the database will block them from modifying the menu

2. For users, vendors, menu and orders: who can read and who 
can write each one, according to your rules?

For users/{uid}, only the account owner (isUser(uid)) or an admin can read a profile, while users can only create their own profile as a student and update it without changing their role (only admins can change roles or delete profiles). For vendors/{vendorId}, anyone can read approval shops (approved==true), while unapproved applications can only be read by their creator or an admin. Any signed-in user can apply with approved==false, stall owners can edit their own shop without changing approved or ownerUid, and only admins can approve or delete stalls. For vendors/_{vendorId}/menu/{itemId}, everyone can read the menu items, but only the stall's owner or an admin can write into them.

For orders/{orderId}, only the student who placed the order, the vendor who onws that stall, or an admin can read it. Students can create order with status =='Received' and can edit pickupTime or delete the order only while it is still Received, whereas vendors can only update the status field.

Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

Hiding vendor buttons with RoleRoute or conditional rendering in React only changes what appears on the screen inside the user's browser. Due to React code and Firebase run on the client side, a student can go open the browser's developer console and call updateDoc() directly on a menu document to change its price or daily special end time. What actually stops unauthorised edits is firestore.rules, whcih Google's servers evaluate on every single database request before any data is written. Even if a student bypasses the UI completely and sends a direct write request from the console, Firestore checks vendorOwner(vendorId) == request.auth.uid on the backend and rejects it with permission-denied.