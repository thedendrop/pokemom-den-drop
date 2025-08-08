// Analytics and tracking utilities

// Track ecommerce events
export const trackPurchase = (orderData: {
  transactionId: string;
  value: number;
  currency: string;
  items: Array<{
    itemId: string;
    itemName: string;
    category: string;
    quantity: number;
    price: number;
  }>;
}) => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'purchase', {
      transaction_id: orderData.transactionId,
      value: orderData.value,
      currency: orderData.currency,
      items: orderData.items.map(item => ({
        item_id: item.itemId,
        item_name: item.itemName,
        item_category: item.category,
        quantity: item.quantity,
        price: item.price
      }))
    });
  }
};

// Track add to cart events
export const trackAddToCart = (item: {
  itemId: string;
  itemName: string;
  category: string;
  price: number;
  quantity: number;
}) => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'add_to_cart', {
      currency: 'USD',
      value: item.price * item.quantity,
      items: [{
        item_id: item.itemId,
        item_name: item.itemName,
        item_category: item.category,
        quantity: item.quantity,
        price: item.price
      }]
    });
  }
};

// Track remove from cart events
export const trackRemoveFromCart = (item: {
  itemId: string;
  itemName: string;
  category: string;
  price: number;
  quantity: number;
}) => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'remove_from_cart', {
      currency: 'USD',
      value: item.price * item.quantity,
      items: [{
        item_id: item.itemId,
        item_name: item.itemName,
        item_category: item.category,
        quantity: item.quantity,
        price: item.price
      }]
    });
  }
};

// Track view item events
export const trackViewItem = (item: {
  itemId: string;
  itemName: string;
  category: string;
  price: number;
}) => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'view_item', {
      currency: 'USD',
      value: item.price,
      items: [{
        item_id: item.itemId,
        item_name: item.itemName,
        item_category: item.category,
        price: item.price
      }]
    });
  }
};

// Track newsletter signup
export const trackNewsletterSignup = () => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'newsletter_signup', {
      event_category: 'engagement',
      event_label: 'newsletter'
    });
  }
};

// Track Den Drop waitlist signup
export const trackWaitlistSignup = () => {
  if (typeof window !== 'undefined' && typeof window.gtag !== 'undefined') {
    window.gtag('event', 'waitlist_signup', {
      event_category: 'engagement',
      event_label: 'den_drop_waitlist'
    });
  }
};