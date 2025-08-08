import { Shield, Eye, Lock, Users } from 'lucide-react';
import SEO from '@/components/SEO';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SEO 
        title="Privacy Policy"
        description="Read The Pokémom Den's Privacy Policy. We respect your privacy and protect your personal information when shopping for Pokémon mystery boxes."
        keywords="privacy policy, pokemom den privacy, data protection, personal information"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-gray-600 mb-8">Last updated: January 2024</p>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <Shield className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Our Privacy Commitment</h2>
                <p className="text-gray-600">
                  At The Pokemom Den, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website or make purchases.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Eye className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Information We Collect</h2>
                <div className="space-y-4 text-gray-600">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Information You Provide</h3>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Name, email address, and shipping address</li>
                      <li>Payment information (processed securely by our payment processor)</li>
                      <li>Order history and preferences</li>
                      <li>Messages you send us through contact forms</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Automatically Collected Information</h3>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Browser type and version</li>
                      <li>Device information and IP address</li>
                      <li>Pages visited and time spent on site</li>
                      <li>Referring website information</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Users className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">How We Use Your Information</h2>
                <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                  <li>Process and fulfill your orders</li>
                  <li>Send order confirmations and shipping updates</li>
                  <li>Provide customer support</li>
                  <li>Improve our website and services</li>
                  <li>Send promotional emails (only with your consent)</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <Lock className="h-6 w-6 text-pokemom-purple mt-1 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Information Protection</h2>
                <div className="space-y-4 text-gray-600">
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Security Measures</h3>
                    <p>We use SSL encryption, secure servers, and industry-standard security measures to protect your information</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Payment Security</h3>
                    <p>Credit card information is processed securely through Shopify Payments and is never stored on our servers</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Information Sharing</h2>
              <p className="text-gray-600 mb-4">
                We do not sell, trade, or rent your personal information to third parties. We may share information only in these limited circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>With service providers who help us operate our business (shipping, payment processing)</li>
                <li>When required by law or to protect our rights</li>
                <li>In connection with a business transfer or sale</li>
              </ul>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Rights</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>Access the personal information we have about you</li>
                <li>Request corrections to your information</li>
                <li>Request deletion of your information (subject to legal requirements)</li>
                <li>Opt out of promotional communications at any time</li>
              </ul>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Cookies</h2>
              <p className="text-gray-600 mb-4">
                We use cookies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can control cookies through your browser settings.
              </p>
            </div>
            
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Us</h2>
              <p className="text-gray-600">
                If you have questions about this Privacy Policy or your personal information, please contact us at hello@thedendrop.com.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}