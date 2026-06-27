import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

function FAQ() {
    const [activeIndex, setActiveIndex] = useState(null);

    const faqs = [
        {
            question: "What is UtiliShare?",
            answer: "UtiliShare is a community resource sharing platform that connects people who have resources with those who need them. From tools to parking spaces, you can share or borrow almost anything!",
        },
        {
            question: "How does the booking process work?",
            answer: "Browse available resources, select the dates/times you need, submit a booking request, and wait for the owner's approval. Once approved, you'll receive confirmation and can pick up the resource.",
        },
        {
            question: "Is there a deposit required?",
            answer: "Most resources require a security deposit, which is held during the rental period and returned after you return the item in good condition. The deposit amount varies by resource.",
        },
        {
            question: "How is pricing determined?",
            answer: "Resource owners set their own prices. Rates can be hourly, daily, or weekly depending on the type of resource. All fees are displayed clearly before booking.",
        },
        {
            question: "What if something gets damaged?",
            answer: "Report any damage immediately through the platform. We have a damage resolution process that's fair to both parties. Your security deposit may be used to cover repair costs.",
        },
        {
            question: "How do I build my trust score?",
            answer: "Your trust score increases by completing bookings, receiving positive reviews, timely returns, and maintaining good communication. Higher trust scores unlock more features.",
        },
        {
            question: "Can I share any type of resource?",
            answer: "Most items can be shared! We support tools, equipment, parking spaces, study rooms, sports gear, electronics, and more. Prohibited items include weapons, illegal substances, and hazardous materials.",
        },
        {
            question: "How do payments work?",
            answer: "We use a secure digital wallet system. Payments are held in escrow during the rental period and released to the owner after successful completion. You can withdraw your earnings anytime.",
        },
        {
            question: "What if I need to cancel a booking?",
            answer: "You can cancel bookings according to the cancellation policy. Early cancellations typically result in full refunds, while late cancellations may incur fees. Check the specific resource's policy before booking.",
        },
        {
            question: "Is my information safe?",
            answer: "Yes! We use industry-standard encryption and security measures to protect your data. We never share your personal information with third parties without your consent.",
        },
        {
            question: "How do I contact support?",
            answer: "You can reach our support team through the Contact page, via email at support@UtiliShare.com, or through the in-app messaging system. We typically respond within 24 hours.",
        },
        {
            question: "Can I list multiple resources?",
            answer: "Absolutely! There's no limit to how many resources you can share. The more you share, the more you can earn and help your community.",
        },
    ];

    const toggleFAQ = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    return (
        <div className="min-h-screen pt-28 pb-10 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 text-slate-900 dark:text-slate-100">
            <div className="max-w-4xl mx-auto text-slate-900 dark:text-slate-100">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold mb-4 text-slate-900 dark:text-slate-100">
                        Frequently Asked Questions
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-300">
                        Find answers to common questions about UtiliShare
                    </p>
                </div>

                <div className="space-y-4 text-slate-900 dark:text-slate-100">
                    {faqs.map((faq, index) => (
                        <div
                            key={index}
                            className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden text-slate-900 dark:text-slate-100"
                        >
                            <div
                                className="p-6 cursor-pointer flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                                onClick={() => toggleFAQ(index)}
                            >
                                <h3 className="text-lg font-bold pr-4 text-slate-900 dark:text-slate-100">
                                    {faq.question}
                                </h3>
                                {activeIndex === index ? (
                                    <FaChevronUp className="text-primary-500 flex-shrink-0" />
                                ) : (
                                    <FaChevronDown className="text-primary-500 flex-shrink-0" />
                                )}
                            </div>
                            {activeIndex === index && (
                                <div className="px-6 pb-6 pt-2 border-t border-slate-200 dark:border-slate-700">
                                    <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                                        {faq.answer}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-12 bg-gradient-to-r from-primary-500 to-teal-600 rounded-2xl p-8 text-center text-white">
                    <h3 className="text-2xl font-bold mb-3">
                        Still have questions?
                    </h3>
                    <p className="text-lg mb-6 opacity-90">
                        Our support team is here to help. Contact us anytime!
                    </p>
                    <a
                        href="/contact"
                        className="inline-block px-8 py-3 bg-white text-primary-500 font-bold rounded-lg hover:bg-slate-50 hover:shadow-lg transition-all"
                    >
                        Contact Support
                    </a>
                </div>
            </div>
        </div>
    );
}

export default FAQ;
