import { useEffect } from 'react';
import { Card } from '@/components/ui/card';

export default function Terms() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card className="p-8">
        <h1 className="text-3xl font-bold mb-8">End User License Agreement (Terms of Service)</h1>
        <p className="text-sm text-muted-foreground mb-6">Effective Date: January 11, 2025</p>

        <div className="space-y-6 text-sm">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Agreement to Terms</h2>
            <p>
              By accessing or using The Den Drop website (thedendrop.com) and services, you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Use of Our Service</h2>
            <p>The Den Drop provides an e-commerce platform for purchasing Pokémom-themed mystery boxes and accessories. By using our service, you agree to:</p>
            <ul className="list-disc pl-6 space-y-1 mt-2">
              <li>Provide accurate and complete information</li>
              <li>Maintain the security of your account</li>
              <li>Be responsible for all activities under your account</li>
              <li>Not use our service for any illegal or unauthorized purpose</li>
              <li>Not violate any laws in your jurisdiction</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Products and Pricing</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>All prices are in USD and subject to change without notice</li>
              <li>We reserve the right to modify or discontinue products</li>
              <li>Product descriptions and images are for reference; actual items may vary</li>
              <li>Mystery boxes contain random items and specific contents cannot be guaranteed</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Orders and Payment</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>By placing an order, you agree to pay all charges including taxes and shipping</li>
              <li>Payment processing is handled securely through Stripe</li>
              <li>We reserve the right to refuse or cancel orders at our discretion</li>
              <li>Order confirmation does not guarantee product availability</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Shipping and Delivery</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Shipping times are estimates and not guaranteed</li>
              <li>Risk of loss passes to you upon delivery to the carrier</li>
              <li>We are not responsible for delays due to customs or shipping carriers</li>
              <li>Shipping charges are non-refundable</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Returns and Refunds</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Unopened items may be returned within 30 days of delivery</li>
              <li>Mystery boxes cannot be returned once opened due to their nature</li>
              <li>Return shipping costs are the responsibility of the customer</li>
              <li>Refunds will be processed within 7-10 business days of receipt</li>
              <li>Damaged or defective items will be replaced at no cost</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Intellectual Property</h2>
            <p>
              All content on this website, including text, graphics, logos, images, and software, is the property of The Den Drop or its content suppliers and is protected by copyright and trademark laws. The Pokémom brand and related imagery are proprietary to The Den Drop.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. User Content</h2>
            <p>
              By submitting reviews, comments, or other content, you grant us a non-exclusive, royalty-free, perpetual license to use, reproduce, and publish such content. You represent that you own or have the necessary rights to the content you submit.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Privacy and Data Protection</h2>
            <p>
              Your use of our service is also governed by our Privacy Policy. We use QuickBooks for accounting integration, which may involve sharing order and customer data for financial record-keeping purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. Third-Party Services</h2>
            <p>Our service integrates with third-party services including:</p>
            <ul className="list-disc pl-6 space-y-1 mt-2">
              <li>Stripe for payment processing</li>
              <li>SendGrid for email communications</li>
              <li>QuickBooks for accounting and financial management</li>
            </ul>
            <p className="mt-2">These services have their own terms and privacy policies.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Disclaimer of Warranties</h2>
            <p>
              Our service is provided "as is" without any warranties, express or implied. We do not warrant that the service will be uninterrupted, secure, or error-free. Products are sold "as is" and we make no warranties regarding their quality, safety, or fitness for a particular purpose beyond applicable consumer protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">12. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, The Den Drop shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service. Our total liability shall not exceed the amount paid by you for the product giving rise to the claim.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">13. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless The Den Drop, its affiliates, and their respective officers, directors, employees, and agents from any claims, damages, or expenses arising from your use of the service or violation of these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">14. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to its conflict of law provisions. Any disputes shall be resolved in the courts of competent jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">15. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting. Your continued use of the service constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">16. Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">17. Contact Information</h2>
            <p>For questions about these Terms, please contact us at:</p>
            <div className="mt-2">
              <p>The Den Drop</p>
              <p>Email: support@thedendrop.com</p>
              <p>Website: https://thedendrop.com</p>
            </div>
          </section>
        </div>
      </Card>
    </div>
  );
}