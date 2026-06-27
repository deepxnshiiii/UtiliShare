import React from "react";
import { Link } from "react-router-dom";
function TermsOfService() {
    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                        Terms of Service
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-300">
                        Last updated: February 27, 2026
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                            1. Acceptance of Terms
                        </h2>
                        <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                            By accessing or using UtiliShare, you agree to be
                            bound by these Terms of Service. If you do not agree
                            to these terms, please do not use our services.
                        </p>
                    </section>

                    <section>
                        <h2>2. Eligibility</h2>
                        <p>
                            You must meet the following requirements to use
                            UtiliShare:
                        </p>
                        <ul>
                            <li>Be at least 18 years old</li>
                            <li>
                                Have the legal capacity to enter into contracts
                            </li>
                            <li>
                                Provide accurate and complete registration
                                information
                            </li>
                            <li>
                                Maintain the security of your account
                                credentials
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>3. User Responsibilities</h2>
                        <p>As a user of UtiliShare, you agree to:</p>
                        <ul>
                            <li>
                                Provide accurate information about listed
                                resources
                            </li>
                            <li>
                                Treat borrowed resources with care and respect
                            </li>
                            <li>
                                Return resources on time and in the agreed-upon
                                condition
                            </li>
                            <li>
                                Communicate promptly and professionally with
                                other users
                            </li>
                            <li>
                                Report any damages, issues, or safety concerns
                                immediately
                            </li>
                            <li>
                                Comply with all applicable laws and regulations
                            </li>
                            <li>
                                Not engage in fraudulent, abusive, or illegal
                                activities
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>4. Resource Listings</h2>
                        <p>When listing resources, owners must:</p>
                        <ul>
                            <li>
                                Own or have permission to share the listed items
                            </li>
                            <li>Provide accurate descriptions and photos</li>
                            <li>Set fair and reasonable pricing</li>
                            <li>
                                Disclose any defects, limitations, or special
                                requirements
                            </li>
                            <li>
                                Maintain resources in safe, working condition
                            </li>
                            <li>
                                Not list prohibited items (weapons, illegal
                                substances, hazardous materials)
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>5. Bookings and Payments</h2>
                        <p>The booking and payment process includes:</p>
                        <ul>
                            <li>
                                Borrowers submit booking requests; owners
                                approve or decline
                            </li>
                            <li>
                                Payments are processed through our secure
                                payment system
                            </li>
                            <li>
                                Security deposits may be required and held
                                during rentals
                            </li>
                            <li>
                                Cancellation policies vary by resource; review
                                before booking
                            </li>
                            <li>We charge a service fee on transactions</li>
                            <li>
                                Refunds are processed according to our refund
                                policy
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>6. Trust Score and Reviews</h2>
                        <p>Our trust system operates as follows:</p>
                        <ul>
                            <li>
                                Users earn trust scores based on their platform
                                activity
                            </li>
                            <li>
                                Reviews must be honest, relevant, and respectful
                            </li>
                            <li>
                                Fake reviews or manipulation of trust scores is
                                prohibited
                            </li>
                            <li>
                                We may remove reviews that violate our
                                guidelines
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>7. Liability and Insurance</h2>
                        <p>
                            UtiliShare acts as a platform connecting users. We
                            are not responsible for:
                        </p>
                        <ul>
                            <li>
                                The condition, quality, or safety of listed
                                resources
                            </li>
                            <li>
                                The conduct of users or any interactions between
                                them
                            </li>
                            <li>
                                Disputes arising from resource sharing
                                transactions
                            </li>
                            <li>
                                Loss, damage, or injury related to shared
                                resources
                            </li>
                        </ul>
                        <p>
                            Users are encouraged to obtain appropriate insurance
                            coverage for their listed resources.
                        </p>
                    </section>

                    <section>
                        <h2>8. Dispute Resolution</h2>
                        <p>
                            If disputes arise between users, we encourage
                            resolution through our platform's messaging and
                            mediation services. For unresolved disputes:
                        </p>
                        <ul>
                            <li>Contact our support team for assistance</li>
                            <li>
                                We may mediate to help reach a fair resolution
                            </li>
                            <li>
                                Serious violations may result in account
                                suspension
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>9. Prohibited Conduct</h2>
                        <p>The following activities are strictly prohibited:</p>
                        <ul>
                            <li>
                                Fraud, misrepresentation, or deceptive practices
                            </li>
                            <li>
                                Harassment, discrimination, or abusive behavior
                            </li>
                            <li>Violations of intellectual property rights</li>
                            <li>
                                Attempts to circumvent platform fees or
                                processes
                            </li>
                            <li>
                                Spamming, phishing, or unauthorized solicitation
                            </li>
                            <li>
                                Hacking, data scraping, or security breaches
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2>10. Intellectual Property</h2>
                        <p>
                            All content on UtiliShare, including logos, designs,
                            text, and software, is owned by or licensed to us.
                            You may not copy, modify, or distribute our content
                            without permission.
                        </p>
                    </section>

                    <section>
                        <h2>11. Account Termination</h2>
                        <p>
                            We reserve the right to suspend or terminate
                            accounts that:
                        </p>
                        <ul>
                            <li>Violate these Terms of Service</li>
                            <li>Engage in fraudulent or illegal activities</li>
                            <li>
                                Receive multiple complaints or negative reviews
                            </li>
                            <li>Remain inactive for extended periods</li>
                        </ul>
                    </section>

                    <section>
                        <h2>12. Changes to Terms</h2>
                        <p>
                            We may modify these Terms of Service at any time.
                            Continued use of the platform after changes
                            constitutes acceptance of the new terms.
                        </p>
                    </section>

                    <section>
                        <h2>13. Governing Law</h2>
                        <p>
                            These terms are governed by the laws of the
                            jurisdiction in which UtiliShare operates. Any
                            disputes will be resolved in the appropriate courts
                            of that jurisdiction.
                        </p>
                    </section>

                    <section>
                        <h2>14. Contact Information</h2>
                        <p>
                            For questions about these Terms of Service, contact
                            us at:
                        </p>
                        <p>
                            Email: legal@UtiliShare.com
                            <br />
                            Address: 123 Sharing Street, Community City, CC
                            12345
                        </p>
                    </section>

                    <div className="flex gap-4 mt-8">
                        <Link to="/privacy" className="px-6 py-3 border-2 border-teal-600 text-teal-600 dark:text-teal-400 font-semibold rounded-lg hover:bg-teal-50 dark:hover:bg-slate-700 transition-all">
                            Read Privacy Policy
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

export default TermsOfService;
