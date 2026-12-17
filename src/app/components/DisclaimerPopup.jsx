"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

const STORAGE_KEY = "mpcpct_disclaimer_seen";

export default function DisclaimerPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const close = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
    window.dispatchEvent(new Event("disclaimerClosed"));
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-2 text-amber-600">
          <AlertTriangle className="h-6 w-6" />
          <h2 id="disclaimer-title" className="text-lg font-bold">
            Disclaimer / अस्वीकरण
          </h2>
        </div>

        <p className="mb-3 text-sm text-gray-800">
          This website is only for <strong>practice purposes</strong>. It is{" "}
          <strong>not a government website</strong> and is not affiliated with
          MAP_IT or any government department.
        </p>
        <p className="mb-5 text-sm text-gray-800">
          यह वेबसाइट केवल <strong>अभ्यास (प्रैक्टिस)</strong> के लिए है। यह{" "}
          <strong>सरकारी वेबसाइट नहीं है</strong> और इसका MAP_IT या किसी भी
          सरकारी विभाग से कोई संबंध नहीं है।
        </p>

        <button
          type="button"
          onClick={close}
          className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700"
          autoFocus
        >
          I Understand / मैं समझ गया
        </button>
      </div>
    </div>
  );
}
