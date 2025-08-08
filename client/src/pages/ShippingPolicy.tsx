import { Truck, Clock, Package, MapPin } from 'lucide-react';

export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Shipping Policy</h1>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <Truck className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Shipping Methods & Times</h2>
                <div className="space-y-4 text-gray-600">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Standard Shipping (5-7 business days)</h3>
                    <p>Free on orders over $35, or $4.99 for orders under $35</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Express Shipping (2-3 business days)</h3>
                    <p>$9.99 for all orders</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Overnight Shipping (1 business day)</h3>
                    <p>$19.99 for all orders</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Clock className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Processing Time</h2>
                <p className="text-gray-600">
                  Orders are typically processed within 1-2 business days. Orders placed on weekends or holidays will be processed on the next business day. You'll receive a tracking number via email once your order ships.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <MapPin className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Shipping Locations</h2>
                <p className="text-gray-600 mb-4">
                  We currently ship to all 50 United States and US territories. International shipping is not available at this time.
                </p>
                <p className="text-gray-600">
                  All orders ship from our facility in Florida via USPS or UPS.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Package className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Packaging & Care</h2>
                <p className="text-gray-600 mb-4">
                  All orders are carefully packaged to ensure your items arrive safely. Mystery boxes and fragile items receive extra protective packaging.
                </p>
                <p className="text-gray-600">
                  We use eco-friendly packaging materials whenever possible and encourage you to recycle or reuse packaging materials.
                </p>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Questions?</h2>
              <p className="text-gray-600">
                If you have questions about shipping or need to track an order, please contact us at hello@thedendrop.com or visit our{' '}
                <a href="/contact-us" className="text-pokemom-purple hover:underline">Contact Us</a> page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}