import type {
  CatalogEvent,
  CommerceEventName,
  ConsentCategory,
  DriverContext,
  EventRegistrar,
  TrackingDriver,
  TrackingDriverConfig,
  TrackingParams,
} from '@trackwire/core';

declare module '@trackwire/core' {
  interface TrackingDriverConfigs {
    'meta-pixel': MetaPixelConfig
  }
}

export interface MetaPixelConfig {
  pixelId: string | undefined
  autoConfig?: boolean
  trackPageView?: boolean
}

interface Fbq {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: Fbq
  loaded: boolean
  version: string
}

interface FbqWindow {
  fbq?: Fbq
  _fbq?: Fbq
}

interface TrackOptions {
  eventID: string
}

type MetaCommerceEvent = Exclude<CommerceEventName, 'cart.remove'>;

const COMMERCE_EVENTS: Record<MetaCommerceEvent, string> = {
  'item.view': 'ViewContent',
  'cart.add': 'AddToCart',
  'checkout.begin': 'InitiateCheckout',
  'checkout.payment_info': 'AddPaymentInfo',
  'checkout.purchase': 'Purchase',
};

export class MetaPixelDriver implements TrackingDriver {
  static readonly driver = 'meta-pixel';

  private granted = false;

  private constructor(
    readonly category: ConsentCategory,
    private readonly pixelId: string,
    private readonly autoConfig: boolean,
    private readonly trackPageView: boolean,
  ) {}

  static create({ category = 'marketing', pixelId, autoConfig = true, trackPageView = true }: TrackingDriverConfig<'meta-pixel'>): MetaPixelDriver | null {
    return pixelId ? new MetaPixelDriver(category, pixelId, autoConfig, trackPageView) : null;
  }

  boot({ consent, scripts }: DriverContext): void {
    scripts.load({
      key: 'metaPixel',
      src: 'https://connect.facebook.net/en_US/fbevents.js',
      attributes: { 'crossorigin': false, 'data-category': this.category },
      beforeLoad: () => this.init(),
    }, consent.trigger(this.category));

    this.granted = consent.isGranted(this.category);
    consent.onUpdate(({ consent }) => this.syncConsent(consent.isGranted(this.category)));
  }

  subscribe(events: EventRegistrar): void {
    events.listen('auth.register', event => this.track('CompleteRegistration', { method: event.data.method }));
    events.listen('search.submit', event => this.track('Search', { search_string: event.data.term }));
    events.listen('wishlist.add', event => this.track('AddToWishlist', {
      content_ids: [String(event.data.id)],
      content_category: event.data.contentType,
    }));

    for (const [name, metaName] of Object.entries(COMMERCE_EVENTS) as Array<[MetaCommerceEvent, string]>) {
      events.listen(name, event => this.commerce(metaName, event));
    }
  }

  private commerce(name: string, { data, currency }: CatalogEvent<MetaCommerceEvent>): void {
    this.track(name, {
      ...(data.content?.id ? { content_ids: [String(data.content.id)] } : {}),
      content_name: data.content?.title,
      content_type: 'product',
      currency,
      value: data.value,
      num_items: data.quantity,
    }, data.transactionId ? { eventID: data.transactionId } : undefined);
  }

  private track(name: string, data: TrackingParams, options?: TrackOptions): void {
    const fbq = (window as Window & FbqWindow).fbq;
    if (!fbq) return;

    fbq('track', name, data, options);
  }

  private syncConsent(granted: boolean): void {
    if (granted === this.granted) return;

    this.granted = granted;
    (window as Window & FbqWindow).fbq?.('consent', granted ? 'grant' : 'revoke');
  }

  private init(): void {
    const target = window as Window & FbqWindow;
    const fbq = createQueue();

    target.fbq = fbq;
    target._fbq ??= fbq;

    if (!this.autoConfig) fbq('set', 'autoConfig', false, this.pixelId);
    fbq('init', this.pixelId);
    if (this.trackPageView) fbq('track', 'PageView');
  }
}

function createQueue(): Fbq {
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
      return;
    }

    if (args[0] !== 'consent') {
      fbq.queue.push(args);
      return;
    }

    fbq.queue = fbq.queue.filter(entry => entry[0] !== 'consent');
    fbq.queue.unshift(args);
  } as Fbq;

  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];

  return fbq;
}
