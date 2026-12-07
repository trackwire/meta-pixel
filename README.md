<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/dark/logo.svg">
    <img alt="Trackwire" src="https://raw.githubusercontent.com/trackwire/.github/master/profile/assets/images/logo/light/logo.svg" width="214" height="60">
  </picture>
</p>

# @trackwire/meta-pixel

[![CI](https://github.com/trackwire/meta-pixel/actions/workflows/ci.yml/badge.svg)](https://github.com/trackwire/meta-pixel/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@trackwire/meta-pixel?color=0d9488)](https://www.npmjs.com/package/@trackwire/meta-pixel)
[![Bundle size](https://img.shields.io/bundlejs/size/@trackwire/meta-pixel?color=0d9488)](https://bundlejs.com/?q=@trackwire/meta-pixel)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0d9488)](https://www.npmjs.com/package/@trackwire/meta-pixel?activeTab=dependencies)
[![TypeScript](https://img.shields.io/badge/types-included-0d9488?logo=typescript&logoColor=white)](https://www.npmjs.com/package/@trackwire/meta-pixel)
[![License](https://img.shields.io/badge/license-MIT-0d9488)](https://github.com/trackwire/meta-pixel/blob/master/LICENSE)

[Meta Pixel](https://developers.facebook.com/docs/meta-pixel) driver for [Trackwire](https://github.com/trackwire/core).

```bash
npm install @trackwire/core @trackwire/meta-pixel
```

With Nuxt, add `'@trackwire/meta-pixel/nuxt'` to `modules`. Without a framework, register it yourself:

```ts
tracker.extend(MetaPixelDriver);
```

## Config

```ts
drivers: {
  metaPixel: {
    driver: 'meta-pixel',
    pixelId: '000000000000000',
  },
}
```

| Option | Default | Description |
|---|---|---|
| `pixelId` | — | Required. The driver is skipped without it |
| `autoConfig` | `true` | `false` turns off Meta's automatic event setup |
| `trackPageView` | `true` | Tracks `PageView` on load |
| `category` | `'marketing'` | Consent category, also written to the script as `data-category` |

`fbq` is set up at boot; the script loads once the category is granted. When the category is granted or withdrawn later, the pixel's consent is updated with `fbq('consent', 'grant' | 'revoke')`.

## Events

### Account

| Event | Meta Pixel event |
|---|---|
| `auth.register` | `CompleteRegistration` |

### Content and community

| Event | Meta Pixel event |
|---|---|
| `search.submit` | `Search` |

### Products

| Event | Meta Pixel event |
|---|---|
| `item.view` | `ViewContent` |
| `item.customize` | `CustomizeProduct` |
| `wishlist.add` | `AddToWishlist` |

### Cart and checkout

| Event | Meta Pixel event |
|---|---|
| `cart.add` | `AddToCart` |
| `checkout.begin` | `InitiateCheckout` |
| `checkout.payment_info` | `AddPaymentInfo` |
| `checkout.purchase` | `Purchase` |

### Subscriptions and donations

| Event | Meta Pixel event |
|---|---|
| `subscription.begin` | `Subscribe` |
| `trial.begin` | `StartTrial` |
| `donation.complete` | `Donate` |

### Leads

| Event | Meta Pixel event |
|---|---|
| `lead.submit` | `Lead` |
| `application.submit` | `SubmitApplication` |
| `contact.begin` | `Contact` |
| `appointment.book` | `Schedule` |
| `location.find` | `FindLocation` |

### Other events

Other events, including custom events, are not sent. Commerce events use `transactionId` as the deduplication `eventID`. The other events send `value` and `currency` when a `value` is given.

## Development

```bash
npm install
npm run build
npm test
npm run lint
npm run typecheck
```

Releases are managed with [Changesets](https://github.com/changesets/changesets): add a changeset with `npm run changeset`, and the release workflow publishes merged versions to npm.

## License

[MIT](https://github.com/trackwire/meta-pixel/blob/master/LICENSE)
