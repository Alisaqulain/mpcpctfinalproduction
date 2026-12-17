"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, BookOpen, Keyboard, ClipboardCheck } from "lucide-react";

const STORAGE_KEY = "mpcpct_login_welcome_seen";
const DISCLAIMER_KEY = "mpcpct_disclaimer_seen";

const safeGet = (store, key) => {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
};
const safeSet = (store, key, value) => {
  try {
    store.setItem(key, value);
  } catch {
    /* ignore */
  }
};
const safeRemove = (store, key) => {
  try {
    store.removeItem(key);
  } catch {
    /* ignore */
  }
};

/**
 * Shown once on the home page after the user logs in / signs up.
 * The "seen" flag is cleared whenever the user is found logged out,
 * so the popup appears again after the next login.
 */
export default function LoginWelcomePopup({ isAuthenticated, authChecked }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!authChecked) return;
    if (!isAuthenticated) {
      safeRemove(localStorage, STORAGE_KEY);
      setOpen(false);
      return;
    }
    if (safeGet(localStorage, STORAGE_KEY)) return;

    // Don't stack on top of the disclaimer popup — wait until it's closed.
    if (safeGet(sessionStorage, DISCLAIMER_KEY)) {
      setOpen(true);
      return;
    }
    const onDisclaimerClosed = () => setOpen(true);
    window.addEventListener("disclaimerClosed", onDisclaimerClosed);
    return () => window.removeEventListener("disclaimerClosed", onDisclaimerClosed);
  }, [isAuthenticated, authChecked]);

  const close = () => {
    safeSet(localStorage, STORAGE_KEY, "1");
    setOpen(false);
  };

  if (!open) return null;

  const features = [
    { icon: BookOpen, en: "Learning", hi: "लर्निंग" },
    { icon: Keyboard, en: "Skill Test", hi: "स्किल टेस्ट" },
    { icon: ClipboardCheck, en: "Exam Mode", hi: "एग्ज़ाम मोड" },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-welcome-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-2 text-green-600">
          <CheckCircle2 className="h-6 w-6" />
          <h2 id="login-welcome-title" className="text-lg font-bold">
            Login Successful / लॉगिन सफल
          </h2>
        </div>

        <p className="mb-2 text-sm text-gray-800">
          You are now logged in. You can now use <strong>Learning</strong>,{" "}
          <strong>Skill Test</strong> and <strong>Exam Mode</strong>.
        </p>
        <p className="mb-4 text-sm text-gray-800">
          अब आप लॉगिन हो चुके हैं। अब आप <strong>लर्निंग</strong>,{" "}
          <strong>स्किल टेस्ट</strong> और <strong>एग्ज़ाम मोड</strong> का उपयोग कर
          सकते हैं।
        </p>

        <div className="mb-5 grid grid-cols-3 gap-2">
          {features.map(({ icon: Icon, en, hi }) => (
            <div
              key={en}
              className="flex flex-col items-center rounded-lg border border-[#290c52]/20 bg-[#290c52]/5 px-1 py-2 text-center"
            >
              <Icon className="mb-1 h-5 w-5 text-[#290c52]" />
              <span className="text-xs font-bold text-[#290c52]">{en}</span>
              <span className="text-[11px] text-gray-600">{hi}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={close}
          className="w-full rounded-lg bg-[#290c52] py-2 font-semibold text-white hover:bg-[#3d1675]"
          autoFocus
        >
          Start Practice / अभ्यास शुरू करें
        </button>
      </div>
    </div>
  );
}
