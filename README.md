# @trackwire/meta-pixel

[![CI](https://github.com/trackwire/meta-pixel/actions/workflows/ci.yml/badge.svg)](https://github.com/trackwire/meta-pixel/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-green)](https://github.com/trackwire/meta-pixel/blob/master/LICENSE)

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

| Event | Meta Pixel event |
|---|---|
| `auth.register` | `CompleteRegistration` |
| `search.submit` | `Search` |
| `wishlist.add` | `AddToWishlist` |
| `item.view` | `ViewContent` |
| `cart.add` | `AddToCart` |
| `checkout.begin` | `InitiateCheckout` |
| `checkout.payment_info` | `AddPaymentInfo` |
| `checkout.purchase` | `Purchase` |

Other events, including custom events, are not sent. Commerce events use `transactionId` as the deduplication `eventID`.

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
