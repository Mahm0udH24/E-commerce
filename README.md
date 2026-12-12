# FreshCart — Angular e-commerce front end

A full store front end built with **Angular 20**, TypeScript and Tailwind CSS: catalogue with
search and pagination, product details, wishlist, cart, checkout and order history. It talks to
a live REST API and is deployed as a static site on GitHub Pages.

**Live demo:** https://mahm0udh24.github.io/E-commerce/

Demo account (created for this demo, safe to use):

```
email:    demo@freshcart.dev
password: Demo12345
```

> The demo is a portfolio project, not a real shop. No payment is taken and no order is fulfilled.

## Screenshots

Captured from the live site.

![Home page](docs/screenshots/home.png)

![Product catalogue](docs/screenshots/products.png)

![Checkout: delivery step](docs/screenshots/checkout-delivery.png)

![Checkout: payment step](docs/screenshots/checkout-payment.png)

![Order confirmation](docs/screenshots/order-confirmation.png)

## What it does

- **Catalogue** — 50+ products from the API, server-side search, pagination, loading states.
- **Product page** — gallery, rating, stock, description, add to cart, save to wishlist.
- **Cart** — quantity control, line totals, order summary.
- **Checkout** — three steps: delivery address, payment method, review and confirm.
- **Orders** — order confirmation screen and order history with payment status
  (paid, cash on delivery, failed).
- **Auth** — register, log in, forgot password, reset code, reset password.
- **UI** — responsive layout, dark mode, accessible focus states, PWA manifest and service worker.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Angular 20, standalone components, signals |
| Styling | Tailwind CSS 4 with a small design system in `src/styles.css` |
| State | Angular signals plus RxJS for HTTP |
| HTTP | `HttpClient` with functional interceptors (token, errors, loading, performance) |
| Build | Angular CLI, static output, deployed to GitHub Pages |

## Run it locally

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build into dist/e-commerce/browser
```

Node 20+ is required. `npm install` works from the committed lockfile.

## Project layout

```
src/app/
  core/            auth, guards, interceptors, models, services
  features/        home, products, details, cart, checkout, orders, wishlist, brands, categories
  shared/          navbar, footer, product card, form input, pipes
src/styles.css     design tokens and shared component classes
```

## How it is built (please read)

This project started as a training exercise on the Route Academy e-commerce API and was then
reworked as a portfolio piece. To be clear about what is mine:

- **Mine:** all Angular application code — components, routing, guards, interceptors, services,
  the design system, the layout, the cart and checkout flows, error and loading handling.
- **Not mine:** the backend. The product, category, brand, cart, order and auth endpoints are the
  public Route Academy teaching API (`ecommerce.routemisr.com`). I consume it; I did not build it.
  Anything the API does server-side — JWT issuing, order persistence, stock checks — is the API's,
  not this repository's.

There is no Docker setup and no automated test suite in this repository. The earlier README claimed
both; it was wrong, and those claims are removed rather than faked.

## Deploy

The site is a static build published from the `gh-pages` branch:

```bash
npm run build -- --base-href /E-commerce/
cp dist/e-commerce/browser/index.html dist/e-commerce/browser/404.html   # SPA fallback
```

## Payments: what is real and what is not

Please read this before assuming the checkout charges cards.

| Part | Status |
| --- | --- |
| Cash on delivery | **Real.** The order is created through the API and appears in order history as unpaid cash. |
| Card form and payment states | **Mock, clearly labelled in the UI.** No card is charged. |
| Paymob integration shape | **Written, not connected.** `core/services/payments/payment.service.ts` follows Paymob's Accept API (auth token, order, payment key, iframe, callback) and switches to `paymob-sandbox` mode when credentials are configured. With none configured it runs the mock, which returns the same intent and outcome objects, with deterministic test cards: `5123 4567 8901 2346` succeeds, any number ending `0000` fails. |

What going live needs, in order:

1. A Paymob (or Kashier) merchant account, with the API key, integration ID and iframe ID held on a
   server, never in this bundle.
2. A small backend to create the order and payment key and to receive Paymob's callback, verify its
   HMAC, and mark the order paid. A browser-only app cannot verify that callback, so the paid state
   cannot be trusted from the front end alone.
3. Order status stored server-side rather than in the app's local record.

## Roadmap

- A backend for payment callbacks so the card flow can leave test mode.
- Automated tests.

## License

MIT — see [LICENSE](LICENSE).
