import { RotateCcw, Shield, Clock, AlertCircle } from 'lucide-react';

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Refund Policy</h1>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <Shield className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Our Commitment</h2>
                <p className="text-gray-600">
                  We stand behind the quality of our products and want you to be completely satisfied with your purchase. If you're not happy with your order, we're here to help make it right.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Clock className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Return Window</h2>
                <div className="space-y-4 text-gray-600">
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Standard Items</h3>
                    <p>30-day return window from delivery date for unused items in original packaging</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Mystery Boxes</h3>
                    <p>7-day return window only if items are damaged or defective upon arrival</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <RotateCcw className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Return Process</h2>
                <div className="space-y-3 text-gray-600">
                  <div className="flex items-start space-x-3">
                    <span className="bg-pokemom-purple text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">1</span>
                    <p>Contact us at hello@thedendrop.com within the return window</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="bg-pokemom-purple text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">2</span>
                    <p>Provide your order number and reason for return</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="bg-pokemom-purple text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">3</span>
                    <p>We'll provide return shipping instructions</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="bg-pokemom-purple text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">4</span>
                    <p>Refund processed within 5-7 business days after we receive your return</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <AlertCircle className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Important Notes</h2>
                <div className="space-y-4 text-gray-600">
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Return Shipping</h3>
                    <p>Customers are responsible for return shipping costs unless the item was damaged or defective</p>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Condition Requirements</h3>
                    <p>Items must be unused, in original packaging, and in resellable condition</p>
                  </div>
                  <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Non-Returnable Items</h3>
                    <p>Opened trading card packs, personalized items, and items damaged by customer use cannot be returned</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Exchanges</h2>
              <p className="text-gray-600 mb-4">
                We currently don't offer direct exchanges. If you'd like a different item, please return your original purchase and place a new order.
              </p>
              <p className="text-gray-600">
                Questions about returns or refunds? Contact us at hello@thedendrop.com - we're here to help!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}