import React from "react";
import { Link } from "react-router-dom";
function PrivacyPolicy() {
    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                        Privacy Policy
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-300">
                        Last updated: February 27, 2026
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                            1. Information We Collect
                        </h2>
                        <p className="mb-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                            We collect information you provide directly to us,
                            including:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4 text-slate-600 dark:text-slate-300">
                            <li>
                                Account information (name, email, phone number)
                            </li>
                            <li>Profile information and preferences</li>
                            <li>Resource listings and booking information</li>
                            <li>Payment and transaction data</li>
                            <li>
                                Communications between users and with support
                            </li>
                            <li>
                                Location data for resource discovery and
                                delivery
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>2. How We Use Your Information</h2>
                        <p>We use the information we collect to:</p>
                        <ul>
                            <li>Provide, maintain, and improve our services</li>
                            <li>
                                Process transactions and send related
                                information
                            </li>
                            <li>
                                Send you technical notices and support messages
                            </li>
                            <li>Respond to your comments and questions</li>
                            <li>
                                Detect, prevent, and address fraud and security
                                issues
                            </li>
                            <li>
                                Personalize and improve your experience on the
                                platform
                            </li>
                            <li>
                                Send promotional communications (with your
                                consent)
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>3. Information Sharing</h2>
                        <p>
                            We may share your information in the following
                            circumstances:
                        </p>
                        <ul>
                            <li>
                                <strong>With other users:</strong> When you make
                                a booking or list a resource, certain
                                information is shared to facilitate the
                                transaction
                            </li>
                            <li>
                                <strong>Service providers:</strong> We share
                                information with third-party vendors who perform
                                services on our behalf
                            </li>
                            <li>
                                <strong>Legal requirements:</strong> We may
                                disclose information if required by law or in
                                response to legal requests
                            </li>
                            <li>
                                <strong>Business transfers:</strong> In
                                connection with any merger, acquisition, or sale
                                of assets
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>4. Data Security</h2>
                        <p>
                            We implement appropriate technical and
                            organizational measures to protect your personal
                            information, including:
                        </p>
                        <ul>
                            <li>Encryption of data in transit and at rest</li>
                            <li>Regular security assessments and audits</li>
                            <li>Access controls and authentication</li>
                            <li>Secure payment processing</li>
                        </ul>
                    </section>

                    <section>
                        <h2>5. Your Rights and Choices</h2>
                        <p>You have the right to:</p>
                        <ul>
                            <li>
                                Access, update, or delete your personal
                                information
                            </li>
                            <li>
                                Opt-out of marketing communications at any time
                            </li>
                            <li>Request a copy of your data</li>
                            <li>
                                Disable cookies through your browser settings
                            </li>
                            <li>Close your account</li>
                        </ul>
                    </section>

                    <section>
                        <h2>6. Cookies and Tracking</h2>
                        <p>
                            We use cookies and similar technologies to collect
                            usage information, improve our services, and provide
                            personalized content. You can control cookies
                            through your browser settings.
                        </p>
                    </section>

                    <section>
                        <h2>7. Data Retention</h2>
                        <p>
                            We retain your information for as long as your
                            account is active or as needed to provide services.
                            We may retain certain information after account
                            closure for legal, security, and business purposes.
                        </p>
                    </section>

                    <section>
                        <h2>8. Children's Privacy</h2>
                        <p>
                            Our services are not intended for children under 18.
                            We do not knowingly collect information from
                            children under 18.
                        </p>
                    </section>

                    <section>
                        <h2>9. Changes to Privacy Policy</h2>
                        <p>
                            We may update this privacy policy from time to time.
                            We will notify you of significant changes by posting
                            the new policy and updating the "Last updated" date.
                        </p>
                    </section>

                    <section>
                        <h2>10. Contact Us</h2>
                        <p>
                            If you have questions about this Privacy Policy,
                            please contact us at:
                        </p>
                        <p>
                            Email: privacy@UtiliShare.com
                            <br />
                            Address: 123 Sharing Street, Community City, CC
                            12345
                        </p>
                    </section>

                    <div className="flex gap-4 mt-8">
                        <Link to="/terms" className="px-6 py-3 border-2 border-teal-600 text-teal-600 dark:text-teal-400 font-semibold rounded-lg hover:bg-teal-50 dark:hover:bg-slate-700 transition-all">
                            Read Terms of Service
                        </Link>
                        <Link to="/contact" className="px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-all">
                            Contact Us
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PrivacyPolicy;
