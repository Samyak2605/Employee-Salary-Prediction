"use client";

import Link from "next/link";

export default function PaymentGatewayPlaceholder() {
  return (
    <div className="flex flex-col items-center mt-40 h-60 justify-center  px-4 text-center">
      <p className="text-lg  mb-8">
        The Payment Gateway is under development. Stay tuned!
      </p>
      <Link href="/dashboard">
        <button className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition">
          Go Back to Dashboard
        </button>
      </Link>
    </div>
  );
}
