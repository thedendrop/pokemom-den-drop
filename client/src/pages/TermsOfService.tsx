import { FileText, AlertTriangle, Scale, CreditCard } from 'lucide-react';
import SEO from '@/components/SEO';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SEO 
        title="Terms of Service"
        description="Read The Pokémom Den's Terms of Service for ordering Pokémon mystery boxes and accessories. Learn about our policies and customer agreement."
        keywords="terms of service, pokemom den terms, customer agreement, purchase policy"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Terms Of Service</h1>
          <p className="text-gray-600 mb-8">Last updated: January 2024</p>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <FileText className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Agreement to Terms</h2>
                <p className="text-gray-600">
                  By accessing and using The Pokemom Den website and services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website or services.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <CreditCard className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Orders & Payment</h2>
                <div className="space-y-4 text-gray-600">
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Order Acceptance</h3>
                    <p>All orders are subject to acceptance and availability. We reserve the right to refuse or cancel orders at our discretion.</p>
                  </div>
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Pricing</h3>
                    <p>Prices are subject to change without notice. The price charged will be the price in effect at the time of order placement.</p>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Payment</h3>
                    <p>Payment is required at time of purchase. We accept major credit cards and other payment methods as available on our site.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Scale className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Product Information</h2>
                <div className="space-y-4 text-gray-600">
                  <p>We strive to display product colors and details as accurately as possible. However, we cannot guarantee that colors or details will appear exactly as shown on your device.</p>
                  <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Mystery Boxes</h3>
                    <p>Mystery box contents are curated by our team and may vary. Items are age-appropriate and hand-selected for quality and fun.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <AlertTriangle className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">User Responsibilities</h2>
                <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                  <li>Provide accurate and complete information when placing orders</li>
                  <li>Maintain the security of your account information</li>
                  <li>Use our website in compliance with all applicable laws</li>
                  <li>Not use our services for any fraudulent or illegal purposes</li>
                  <li>Supervise children's use of products as recommended for their age group</li>
                </ul>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Trademark Disclaimer</h2>
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                <p className="text-gray-600 font-medium">
                  The Pokemom Den is not affiliated with, endorsed by, or sponsored by The Pokémon Company, Nintendo, Game Freak, or any of their sister companies or subsidiaries. All Pokémon names, trademarks, and copyrights are the property of their respective owners.
                </p>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Intellectual Property</h2>
              <p className="text-gray-600 mb-4">
                All content on this website, including text, graphics, logos, images, and software, is the property of The Pokemom Den or its content suppliers and is protected by copyright and other intellectual property laws.
              </p>
              <p className="text-gray-600">
                You may not reproduce, distribute, modify, or create derivative works of our content without written permission.
              </p>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Limitation of Liability</h2>
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                <p className="text-gray-600">
                  The Pokemom Den shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our website or products. Our liability is limited to the amount you paid for the specific product or service.
                </p>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Age Requirements</h2>
              <p className="text-gray-600">
                Our website and services are intended for users 18 years and older. Minors may use our services only with parental supervision and consent.
              </p>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Modifications</h2>
              <p className="text-gray-600 mb-4">
                We reserve the right to modify these Terms of Service at any time. Changes will be posted on this page with an updated effective date.
              </p>
              <p className="text-gray-600">
                Your continued use of our services after changes are posted constitutes acceptance of the modified terms.
              </p>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-600">
                If you have questions about these Terms of Service, please contact us at hello@thedendrop.com.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}