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
