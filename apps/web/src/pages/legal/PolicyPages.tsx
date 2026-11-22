import React from 'react';
import { ArrowLeft, Shield, FileText, RefreshCw, Truck, Phone, Mail, MapPin } from 'lucide-react';

interface PolicyPagesProps {
  page: string;
  onBack: () => void;
}

export const PolicyPages: React.FC<PolicyPagesProps> = ({ page, onBack }) => {
  return (
    <div className="p-4 space-y-4 max-w-md mx-auto pb-24">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <button onClick={onBack} className="p-1 -ml-1 text-slate-700 hover:text-slate-900 flex items-center gap-1 text-xs font-semibold">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Legal & Policies
        </span>
        <div className="w-6" />
      </div>

      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 text-xs leading-relaxed text-slate-700">
        {page === 'privacy' && (
          <>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Shield className="w-5 h-5" />
              <h3>Privacy Policy &amp; Data Protection (DPDP Act 2023)</h3>
            </div>
            <p>
              <strong>Karanjaghadge Local (AapnaCart)</strong> operates in strict adherence to the <em>Digital Personal Data Protection Act, 2023 (DPDP Act)</em> and international <em>Privacy by Design (PbD)</em> engineering principles. This notice details our data fiduciary commitments to you as a Data Principal.
            </p>

            <h4 className="font-bold text-slate-900">1. Data Minimization &amp; Categories of Personal Data</h4>
            <p>
              We collect only the minimum necessary digital personal data required for hyperlocal commerce:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li><strong>Authentication Data:</strong> 10-digit Indian mobile number for cryptographic OTP issuance.</li>
              <li><strong>Fulfillment Data:</strong> Delivery destination address, landmark, pincode, and optional GPS coordinates.</li>
              <li><strong>Profile Data:</strong> Display name and optional user avatar photo.</li>
              <li><strong>Telemetry Data:</strong> Delivery transit timestamp and hand-off verification OTP codes.</li>
            </ul>

            <h4 className="font-bold text-slate-900">2. Purpose Limitation &amp; Merchant Isolation</h4>
            <p>
              Personal data is used exclusively to facilitate order packing, delivery routing, and statutory transaction auditing. We enforce cryptographic role-based access control (RBAC). No merchant can view customer profiles or carts from another shop. We never sell, lease, or monetize your personal data.
            </p>

            <h4 className="font-bold text-slate-900">3. Ephemeral Access &amp; Lifecycle Protection</h4>
            <p>
              Delivery partners are granted access to customer contact and navigation coordinates exclusively during active delivery transit. Once verified via the 4-digit handover PIN, active access is revoked.
            </p>

            <h4 className="font-bold text-slate-900">4. Data Principal Rights</h4>
            <p>Under Section 11–14 of the DPDP Act 2023, you have the right to:</p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li><strong>Right to Access &amp; Portability:</strong> Instantly download an electronic copy of all personal records (JSON format) directly from your Account screen.</li>
              <li><strong>Right to Correction:</strong> Edit your name, email, avatar photo, and addresses anytime via the Edit Profile screen.</li>
              <li><strong>Right to Erasure / Anonymization:</strong> Erase personal identifiers and anonymize transaction history upon account closure.</li>
              <li><strong>Right of Grievance Redressal:</strong> Direct escalation to our Data Protection Officer.</li>
            </ul>

            <h4 className="font-bold text-slate-900">5. Grievance Redressal Officer</h4>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] space-y-1 text-slate-600">
              <div><strong>Grievance Officer:</strong> Data Protection Desk, Karanjaghadge Local</div>
              <div><strong>Email:</strong> <span className="text-[#1b5e39] font-bold">privacy@karanjacart.in</span></div>
              <div><strong>Jurisdiction:</strong> Karanja (Ghadge), Wardha District, Maharashtra, India</div>
              <div><strong>Response SLA:</strong> Within 48 business hours as per statutory DPDP mandates.</div>
            </div>
          </>
        )}

        {page === 'terms' && (
          <>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <FileText className="w-5 h-5" />
              <h3>Terms of Service</h3>
            </div>
            <p>
              Welcome to Karanjaghadge Local. By accessing or using our PWA and native mobile application, you agree to these
              pilot community terms.
            </p>
            <h4 className="font-bold text-slate-900">1. Platform Nature</h4>
            <p>
              Karanjaghadge Local operates as an intermediary marketplace connecting local residents with independent local
              merchants in Karanja (Ghadge) and adjacent areas.
            </p>
            <h4 className="font-bold text-slate-900">2. Single-Shop Cart Constraint</h4>
            <p>
              In our pilot MVP, each order is placed with a single merchant. You may place separate orders with different
              merchants successively.
            </p>
            <h4 className="font-bold text-slate-900">3. Free Pilot Principle</h4>
            <p>
              All marketplace commissions and customer platform fees are ₹0 by default during the community pilot.
            </p>
          </>
        )}

        {page === 'cancellation' && (
          <>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <RefreshCw className="w-5 h-5" />
              <h3>Cancellation & Refund Policy</h3>
            </div>
            <h4 className="font-bold text-slate-900">1. Customer Order Cancellation</h4>
            <p>
              Customers may request cancellation directly in the app <strong>before</strong> the merchant begins preparing
              the order (i.e. while in `placed` or `shop_accepted` status). Once the merchant begins food preparation or packing,
              cancellation cannot be processed.
            </p>
            <h4 className="font-bold text-slate-900">2. Merchant Rejection</h4>
            <p>
              If an item is unexpectedly out of stock, the merchant may reject the order with a transparent explanation.
            </p>
            <h4 className="font-bold text-slate-900">3. Refunds</h4>
            <p>
              In the pilot MVP, payments are Cash on Delivery (COD) or Direct Pay to Shop. In case of issues, cash is
              settled directly or refunded by the merchant.
            </p>
          </>
        )}

        {page === 'delivery' && (
          <>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Truck className="w-5 h-5" />
              <h3>Delivery Terms & Pilot Coverage</h3>
            </div>
            <h4 className="font-bold text-slate-900">1. Service Area</h4>
            <p>
              Our pilot delivery zone covers Karanja (Ghadge) town and immediate surroundings within a 7 km radius.
            </p>
            <h4 className="font-bold text-slate-900">2. Delivery Timeframes</h4>
            <p>
              Deliveries are coordinated manually during the pilot. Average delivery duration is 30–60 minutes depending on
              merchant preparation and rider availability.
            </p>
            <h4 className="font-bold text-slate-900">3. Proof of Handover</h4>
            <p>
              A 4-digit Delivery Verification OTP is provided on your tracking screen. Please disclose this OTP only upon
              physically receiving the items.
            </p>
          </>
        )}

        {page === 'contact' && (
          <>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Phone className="w-5 h-5" />
              <h3>Support & Community Contact</h3>
            </div>
            <p>We are a community-first initiative run directly in Karanja (Ghadge), Maharashtra.</p>
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Helpline: +91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>Email: support@karanjaghadge.local</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Main Bazaar Road, Karanja (Ghadge), Wardha District, Maharashtra - 442203</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
