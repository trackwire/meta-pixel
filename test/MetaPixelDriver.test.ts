import { afterEach, describe, expect, it } from 'vitest';
import { Tracker } from '@trackwire/core';
import type { TrackingDriverConfig } from '@trackwire/core';
import { FakeConsentDriver, FakeScriptLoader } from '@trackwire/core/testing';
import { MetaPixelDriver } from '../src';

interface Fbq {
  (...args: unknown[]): void
  queue: unknown[][]
  callMethod?: (...args: unknown[]) => void
}

type FbqWindow = Window & { fbq?: Fbq, _fbq?: Fbq };

const target = window as FbqWindow;

function makeTracker(config: Partial<TrackingDriverConfig<'meta-pixel'>> = {}, accepted = ['necessary', 'marketing']) {
  const scripts = new FakeScriptLoader();
  const consent = new FakeConsentDriver(accepted);
  const tracker = new Tracker({
    currency: 'TRY',
    drivers: { meta: { driver: 'meta-pixel', pixelId: '123', ...config } },
  }, scripts).extend(MetaPixelDriver);

  tracker.consent.extend('none', () => consent);
  tracker.boot();

  return { tracker, scripts, consent, fbq: target.fbq! };
}

describe('MetaPixelDriver', () => {
  afterEach(() => {
    delete target.fbq;
    delete target._fbq;
  });

  it('needs a pixel id', () => {
    expect(MetaPixelDriver.create({ driver: 'meta-pixel', pixelId: undefined })).toBeNull();
  });

  it('queues the pixel setup before loading the script behind consent', () => {
    const { scripts, fbq } = makeTracker({ autoConfig: false });

    const pixel = scripts.scripts.get('metaPixel')!;
    expect(pixel.script.src).toBe('https://connect.facebook.net/en_US/fbevents.js');
    expect(pixel.script.attributes).toEqual({ 'crossorigin': false, 'data-category': 'marketing' });
    expect(pixel.trigger).toBeInstanceOf(Promise);
    expect(fbq.queue).toEqual([['set', 'autoConfig', false, '123'], ['init', '123'], ['track', 'PageView']]);
    expect(target._fbq).toBe(fbq);
  });

  it('translates catalog events to standard events', () => {
    const { tracker, fbq } = makeTracker({ trackPageView: false });
    fbq.queue = [];

    tracker.dispatch('auth.register', { method: 'email' });
    tracker.dispatch('search.submit', { term: 'concert' });
    tracker.dispatch('wishlist.add', { contentType: 'event', id: 9 });
    tracker.dispatch('checkout.purchase', {
      value: 300,
      quantity: 2,
      transactionId: 'order-1',
      content: { id: 12, title: 'Concert' },
    });
    tracker.dispatch('cart.add', { value: 150, quantity: 1, content: { title: 'Concert' } });

    expect(fbq.queue).toEqual([
      ['track', 'CompleteRegistration', { method: 'email' }, undefined],
      ['track', 'Search', { search_string: 'concert' }, undefined],
      ['track', 'AddToWishlist', { content_ids: ['9'], content_category: 'event' }, undefined],
      ['track', 'Purchase', { content_ids: ['12'], content_name: 'Concert', content_type: 'product', currency: 'TRY', value: 300, num_items: 2 }, { eventID: 'order-1' }],
      ['track', 'AddToCart', { content_name: 'Concert', content_type: 'product', currency: 'TRY', value: 150, num_items: 1 }, undefined],
    ]);
  });

  it('sends a value with the non-commerce events that carry one', () => {
    const { tracker, fbq } = makeTracker({ trackPageView: false });
    fbq.queue = [];

    tracker.dispatch('item.customize', { id: 12 });
    tracker.dispatch('contact.begin', { method: 'phone' });
    tracker.dispatch('subscription.begin', { value: 90 });
    tracker.dispatch('lead.submit');
    tracker.dispatch('donation.complete', { value: 25 });
    tracker.dispatch('appointment.book');

    expect(fbq.queue).toEqual([
      ['track', 'CustomizeProduct', { content_ids: ['12'] }, undefined],
      ['track', 'Contact', { method: 'phone' }, undefined],
      ['track', 'Subscribe', { currency: 'TRY', value: 90 }, undefined],
      ['track', 'Lead', {}, undefined],
      ['track', 'Donate', { currency: 'TRY', value: 25 }, undefined],
      ['track', 'Schedule', {}, undefined],
    ]);
  });

  it('ignores events without a Meta counterpart', () => {
    const { tracker, fbq } = makeTracker({ trackPageView: false });
    fbq.queue = [];

    tracker.dispatch('auth.login', { method: 'email' });
    tracker.dispatch('cart.remove', { value: 0 });
    tracker.dispatch('order.refund', { value: 300, transactionId: 'order-1' });
    tracker.dispatch('tutorial.begin');
    tracker.dispatch('story.open');

    expect(fbq.queue).toEqual([]);
  });

  it('grants and revokes consent when marketing consent changes', () => {
    const { consent, fbq } = makeTracker({ trackPageView: false }, ['necessary']);

    consent.change(['necessary', 'marketing']);
    consent.change(['necessary', 'marketing', 'analytics']);
    consent.change(['necessary']);

    expect(fbq.queue).toEqual([['consent', 'revoke'], ['init', '123']]);
  });
});
