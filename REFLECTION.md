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
