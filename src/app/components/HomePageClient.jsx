"use client";

import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import LoginWelcomePopup from "./LoginWelcomePopup";

const items = [
  { label: "Learning", img: "/lp.jpg" },
  { label: "Skill Test", img: "/skill.webp" },
  { label: "Exam Mode", img: "/exam.jpg" },
];

export default function HomePageClient() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/profile", {
          credentials: 'include', // Ensure cookies are sent
        });
        setIsAuthenticated(response.ok);
        setAuthChecked(true);
        // Don't log 401 errors - they're expected when not logged in
        if (!response.ok && response.status !== 401) {
          console.error("Auth check failed:", response.status);
        }
      } catch (error) {
        setIsAuthenticated(false);
        setAuthChecked(true);
        // Only log unexpected errors
        if (error.name !== 'TypeError') {
          console.error("Auth check error:", error);
        }
      }
    };

    checkAuth();

    const handleAuthStateChanged = (event) => {
      setIsAuthenticated(event.detail.isAuthenticated);
      setAuthChecked(true);
    };

    window.addEventListener("authStateChanged", handleAuthStateChanged);

    return () => {
      window.removeEventListener("authStateChanged", handleAuthStateChanged);
    };
  }, []);

  const validateMobile = (value) => {
    if (!value) return "Mobile number is required";
    if (value.length !== 10) return "Enter a valid 10-digit mobile number";

    for (let i = 0; i < value.length; i++) {
      const char = value.charAt(i);
      if (char < "0" || char > "9") {
        return "Enter a valid 10-digit mobile number";
      }
    }
    return "";
  };

  const handleMobileChange = (e) => {
    const val = e.target.value;
    setMobile(val);
    setError(validateMobile(val));
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error && e.target.value) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const mobileError = validateMobile(mobile);
    if (mobileError) {
      setError(mobileError);
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError("Password is required");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: mobile, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid credentials. Please try again.");
        setIsLoading(false);
      } else {
        window.dispatchEvent(
          new CustomEvent("authStateChanged", {
            detail: { isAuthenticated: true },
          })
        );
        if (data.redirectTo) {
          router.push(`/verify-phone?returnTo=${encodeURIComponent("/")}`);
        } else {
          // Stay on the home page — the welcome popup will show.
          setIsAuthenticated(true);
          setAuthChecked(true);
          setIsLoading(false);
          setMobile("");
          setPassword("");
          router.refresh();
        }
      }
    } catch (err) {
      setError("Something went wrong. Please try again later.");
      setIsLoading(false);
    }
  };

  const backgroundImageStyle = { backgroundImage: "url('/b.jpg')" };

  return (
    <>
      <LoginWelcomePopup isAuthenticated={isAuthenticated} authChecked={authChecked} />
      <style jsx>{`
        /* ============================================
           FIXED LAYOUT MEDIA QUERIES - Desktop View
           UI structure remains same, only sizes adjust
           ============================================ */
        
        /* Base desktop styles - maintain fixed layout */
        @media (min-width: 1024px) {
          .home-container {
            max-width: 100%;
            margin: 0 auto;
            opacity: 1;
            isolation: isolate;
          }
          
          .home-hero {
            padding-right: 0 !important;
          }

          .home-title {
            font-size: 2.25rem !important;
            line-height: 1.25 !important;
          }

          /* Line 2 starts at the same left edge as "Empower Your Future" */
          .home-title-tagline {
            text-align: left !important;
            padding-left: 1.5rem !important;
          }
          
          .home-subtitle {
            font-size: 1.125rem !important;
          }
          
          .home-card-container {
            gap: 2rem !important;
            margin-left: 7rem !important;
            margin-top: 5rem !important;
          }
          
          .home-card {
            width: 18rem !important;
            height: 16rem !important;
            border-width: 0.5rem !important;
          }
          
          .home-card-image {
            height: 12rem !important;
          }
          
          .home-card-text {
            font-size: 1.125rem !important;
            padding: 1rem !important;
            opacity: 1 !important;
            filter: none !important;
          }
          
          .home-login-box {
            width: 13rem !important;
            height: auto !important;
            min-height: 0 !important;
            padding: 1rem !important;
            right: -15px !important;
            top: 0 !important;
            margin-top: -7.5rem !important;
            z-index: 20 !important;
          }

          .home-hero {
            padding-right: 15rem !important;
            max-width: 100% !important;
            position: relative !important;
            z-index: 10 !important;
          }
          
          // .home-welcome-text {
          //   font-size: 1.15rem !important;
          //   padding-top: 1.5rem !important;
          //   padding-bottom: 1.25rem !important;
          //   top: -9.25rem !important;
          //   width: 15% !important;
          //   border-top-left-radius: 0.5rem !important;
          //   border-top-right-radius: 0.5rem !important;
          // }
          
          .home-info-box {
            margin-top: 8.75rem !important;
            padding: 1rem !important;
          }
          
          .home-info-title {
            font-size: 3rem !important;
            padding-top: 1.25rem !important;
          }
          
          .home-info-subtitle {
            font-size: 1.25rem !important;
            margin-top: 1.5rem !important;
          }
          
          .home-info-tip {
            font-size: 1.125rem !important;
            margin-top: 1rem !important;
            padding-left: 12.5rem !important;
          }
        }
        
        /* Large desktop screens (1400px+) */
        @media (min-width: 1400px) {
          .home-title {
            font-size: 2.75rem !important;
          }

          .home-hero {
            padding-right: 15rem !important;
          }
          
          .home-subtitle {
            font-size: 1.25rem !important;
          }
          
          .home-card-container {
            gap: 2.5rem !important;
            margin-left: 8rem !important;
          }
          // .home-welcome-text {
          //   font-size: 1.20rem !important;
          //   padding-top: 1.75rem !important;
          //   padding-bottom: 1.5rem !important;
          //   top: -9.25rem !important;
          //   width: 14.2% !important;
          //   border-top-left-radius: 5 !important;
          //   border-top-right-radius: 5 !important;
          // }
          .hello{
          width: 100% !important;
          border-radius-top: 5px !important;
          }

          .home-card {
            width: 20rem !important;
            height: 18rem !important;
          }
          
          .home-card-image {
            height: 13.5rem !important;
          }
          
          .home-card-text {
            font-size: 1.25rem !important;
          }
          
          .home-login-box {
            width: 14rem !important;
            height: auto !important;
          }
          
          .home-info-title {
            font-size: 3.5rem !important;
          }
          
          .home-info-subtitle {
            font-size: 1.375rem !important;
          }
          
          .home-info-tip {
            font-size: 1.25rem !important;
            padding-left: 14rem !important;
          }
        }
        
        /* Extra large desktop screens (1920px+) */
        @media (min-width: 1920px) {
          .home-title {
            font-size: 3.25rem !important;
          }

          .home-hero {
            padding-right: 16rem !important;
          }
          
          .home-subtitle {
            font-size: 1.375rem !important;
          }
          
          .home-card-container {
            gap: 3rem !important;
            margin-left: 9rem !important;
          }

          //  .home-welcome-text {
          //   font-size: 1.25rem !important;
          //   padding-top: 1.75rem !important;
          //   padding-bottom: 1.5rem !important;
          //   top: -9.25rem !important;
          //   width: 15% !important;
          //   border-top-left-radius: 0.75rem !important;
          //   border-top-right-radius: 0.75rem !important;
          // }
          
          .home-card {
            width: 22rem !important;
            height: 20rem !important;
            border-width: 0.625rem !important;
          }
          
          .home-card-image {
            height: 15rem !important;
          }
          
          .home-card-text {
            font-size: 1.375rem !important;
            padding: 1.25rem !important;
          }
          
          .home-login-box {
            width: 15rem !important;
            height: auto !important;
          }
          
          .home-info-title {
            font-size: 4rem !important;
          }
          
          .home-info-subtitle {
            font-size: 1.5rem !important;
          }
          
          .home-info-tip {
            font-size: 1.375rem !important;
            padding-left: 16rem !important;
          }
        }
        
        /* Medium desktop screens (1200px - 1399px) */
        @media (width >= 1200px) and (width <= 1399px) {
          .home-title {
            font-size: 2.125rem !important;
          }

          .home-hero {
            padding-right: 13rem !important;
          }
          
          .home-subtitle {
            font-size: 1rem !important;
          }
          
          .home-card-container {
            gap: 1.75rem !important;
            margin-left: 9rem !important;
          }
          
          .home-card {
            width: 17rem !important;
            height: 15rem !important;
          }
          
          .home-card-image {
            height: 11rem !important;
          }
          
          .home-card-text {
            font-size: 1rem !important;
          }
          
          .home-login-box {
            width: 12.5rem !important;
            height: auto !important;
          }
          
          .home-info-title {
            font-size: 2.75rem !important;
          }
          
          .home-info-subtitle {
            font-size: 1.125rem !important;
          }
          
          .home-info-tip {
            font-size: 1rem !important;
            padding-left: 11rem !important;
          }
        }
        
        /* Small desktop screens (1024px - 1199px) */
        @media (min-width: 1024px) and (max-width: 1199px) {
          .home-title {
            font-size: 1.875rem !important;
          }

          .home-hero {
            padding-right: 12.5rem !important;
          }
          
          .home-subtitle {
            font-size: 0.9375rem !important;
          }
          
          .home-card-container {
            gap: 1.5rem !important;
            margin-left: 4rem !important;
          }
          
          .home-card {
            width: 16rem !important;
            height: 14rem !important;
          }
          
          .home-card-image {
            height: 10rem !important;
          }
          
          .home-card-text {
            font-size: 0.9375rem !important;
          }
          
          .home-login-box {
            width: 11rem !important;
            height: auto !important;
          }
          
          .home-info-title {
            font-size: 2.5rem !important;
          }
          
          .home-info-subtitle {
            font-size: 1rem !important;
          }
          
          .home-info-tip {
            font-size: 0.9375rem !important;
            padding-left: 10rem !important;
          }
        }
        
        /* Tablet and below - keep existing responsive behavior */
        @media (max-width: 1023px) {
          .home-hero-line1,
          .home-title-tagline {
            text-align: center !important;
            margin-left: 0 !important;
            transform: none !important;
            width: 100% !important;
            font-size: 1.125rem !important;
            line-height: 1.35 !important;
          }

          @media (min-width: 640px) {
            .home-hero-line1,
            .home-title-tagline {
              font-size: 1.25rem !important;
            }
          }

          @media (max-width: 380px) {
            .home-hero-line1,
            .home-title-tagline {
              font-size: 0.95rem !important;
            }
          }
        }

        /* Legacy small desktop (4:3 monitors) — overrides desktop fixed layout above */
        @media (min-width: 769px) and (max-width: 1319px) and (max-aspect-ratio: 4/3) {
          .home-hero {
            padding-right: 0 !important;
          }

          .home-card-container {
            flex-wrap: wrap !important;
            justify-content: center !important;
            margin-left: 0 !important;
            margin-top: 1.5rem !important;
            gap: 0.75rem !important;
          }

          .home-card {
            width: min(100%, 11.5rem) !important;
            max-width: 11.5rem !important;
            height: auto !important;
          }

          .home-card-image {
            height: 7.5rem !important;
          }

          .home-login-box {
            position: relative !important;
            right: auto !important;
            top: auto !important;
            margin-top: 0 !important;
            width: 100% !important;
            max-width: 16rem !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }

          .home-hero-line1,
          .home-title-tagline {
            white-space: normal !important;
            transform: none !important;
            margin-left: 0 !important;
            width: 100% !important;
            text-align: center !important;
          }

          .home-subtitle {
            margin-left: 0 !important;
            text-align: center !important;
          }

          .home-info-box {
            margin-top: 2rem !important;
          }

          .home-info-tip {
            padding-left: 0 !important;
            text-align: center;
          }
        }
        //    .home-welcome-text {
        //     font-size: 1.25rem !important;
        //     padding-top: 1.75rem !important;
        //     padding-bottom: 1.5rem !important;
        //     top: -9.25rem !important;
        //     width: 15% !important;
        //     border-top-left-radius: 0.75rem !important;
        //     border-top-right-radius: 0.75rem !important;
        //   }
        // }

      //   @media (min-width: 1250px) and (max-width: 1299px) {
      //      .home-welcome-text {
      //       font-size: 1.25rem !important;
      //       padding-top: 1.75rem !important;
      //       padding-bottom: 1.5rem !important;
      //       top: -9.25rem !important;
      //       width: 13% !important;
      //       border-top-left-radius: 0.75rem !important;
      //       border-top-right-radius: 0.75rem !important;
      //     }
      // }}
      //   @media (min-width: 1359px) and (max-width: 1399px) {
      //      .home-welcome-text {
      //       font-size: 1.25rem !important;
      //       padding-top: 1.75rem !important;
      //       padding-bottom: 1.5rem !important;
      //       top: -9.25rem !important;
      //       width: 19% !important;
      //       border-top-left-radius: 0.75rem !important;
      //       border-top-right-radius: 0.75rem !important;
      //     }
      // }}
      `}</style>
      
      <div
        className="min-h-screen bg-cover bg-center bg-no-repeat"
        style={backgroundImageStyle}
      >
      <div className="min-h-screen bg-opacity-60 home-container">
        <div className="p-4">
          <div className="mt-4 md:mt-10 home-hero">
            <h1 className="font-bold home-title leading-snug md:text-2xl">
              <span className="block whitespace-nowrap text-center md:text-left md:ml-47 home-hero-line1">
                Empower Your Future with MPCPCT
              </span>
              <span className="block whitespace-nowrap text-center md:text-left md:ml-47 mt-1 home-title-tagline">
                CCC, CPCT &amp; Typing Practice
              </span>
            </h1>
            <p className="text-sm md:text-lg mt-2 md:mt-4 home-subtitle text-center md:text-left md:ml-47">
              Learn typing and computer skills interactively to prepare for
              government roles
            </p>
          </div>

          <div className="flex flex-col lg:flex-row justify-between gap-4 md:gap-6 relative legacy-home-auth-row">
            <div className="flex justify-center ml-0 md:ml-28 md:justify-start mt-10 md:mt-20 animate-fadeInUp gap-2 md:gap-8 lg:gap-x-8 lg:gap-y-6 w-full home-card-container">
              {items.map(({ label, img }, idx) => {
                let colorClass = "bg-red-600";
                if (label === "Learning") colorClass = "bg-green-800";
                else if (label === "Skill Test") colorClass = "bg-blue-900";
                else if (label === "Exam Mode") colorClass = "bg-red-800";

                const altMap = {
                  Learning: "Open Learning mode — typing and computer lessons on MPCPCT",
                  "Skill Test": "Open Skill Test — typing speed and accuracy assessment",
                  "Exam Mode": "Open Exam Mode — CPCT, CCC and mock tests",
                };

                const card = (
                  <div
                    key={label}
                    className="w-full sm:w-72 h-auto md:h-64 rounded-xl overflow-hidden shadow-md border-4 md:border-8 border-[#290c52] bg-white cursor-pointer transform transition-transform duration-300 hover:scale-105 home-card"
                  >
                    <div className="h-20 w-full md:h-48 md:w-full home-card-image relative">
                      <Image
                        src={img}
                        alt={altMap[label] || `${label} — MPCPCT`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 288px"
                        className="object-cover"
                        priority={idx === 0}
                      />
                    </div>
                    <div
                      className={
                        colorClass +
                        " text-white text-center py-1 md:py-4 text-[10px] md:text-lg font-semibold md:font-bold home-card-text"
                      }
                    >
                      {label}
                    </div>
                  </div>
                );

                if (label === "Learning")
                  return (
                    <a href="/learning" key={label} className="flex-1 min-w-0 sm:flex-initial">
                      {card}
                    </a>
                  );
                if (label === "Skill Test")
                  return (
                    <a href="/skill_test" key={label} className="flex-1 min-w-0 sm:flex-initial">
                      {card}
                    </a>
                  );
                if (label === "Exam Mode")
                  return (
                    <a href="/exam" key={label} className="flex-1 min-w-0 sm:flex-initial">
                      {card}
                    </a>
                  );

                return <div key={label}>{card}</div>;
              })}
            </div>

            {/* RIGHT SIDE LOGIN / LOGGED IN BOX */}
            {isAuthenticated ? (
              <div className="w-full lg:w-52 border border-[#290c52] bg-gray-50 shadow-md p-4 py-4 relative lg:absolute lg:right-[-15px] lg:top-0 h-auto rounded animate-fadeInUp lg:mt-[-120px] flex flex-col items-center justify-start self-start home-login-box">
                <div className="text-center">
                  <div className="text-green-700 text-xl font-semibold">
                    You are logged in
                  </div>
                  <a
                    href="/profile"
                    className="mt-4 block mx-auto bg-red-600 text-white py-2 px-4 rounded hover:scale-105 transition-transform text-center"
                  >
                    Go to Profile
                  </a>
                </div>
              </div>
            ) : (
              <>
                {/* <span className="text-pink-300 font-semibold text-[20px] border-2 border-[#290c52] bg-[#290c52] pt-4 md:pt-7 pb-0 md:pb-6 text-center w-full lg:w-48 absolute right-0 lg:right-[-16px] z-10 top-[155px] rounded-tl-lg rounded-tr-lg md:rounded-none lg:top-[-148px] home-welcome-text">
                  Welcome Back
                </span> */}

                <div className="w-full lg:w-52 border-2 border-[#290c52] bg-gray-50 shadow-lg p-4 space-y-3 py-8 md:py-10 relative lg:absolute lg:right-[-15px] lg:top-0 h-auto md:min-h-0 md:h-auto rounded-lg animate-fadeInUp lg:mt-[-120px] home-login-box">
                <span className="text-pink-300 font-semibold text-[20px] border-2 border-[#290c52] bg-[#290c52] pt-4 md:pt-5 pb-3 md:pb-4 text-center w-full left-0 right-0 absolute z-10 top-0 rounded-tl-lg rounded-tr-lg md:rounded-none hello block">
                  Welcome Back
                </span>
                  <div className="font-semibold text-pink-300 text-xl text-center mt-12 md:mt-14">
                    <span className="font-normal text-black text-sm md:text-[14px] block">
                      Login to your MPCPCT Account
                    </span>
                  </div>

                  <GoogleAuthButton returnTo="/" label="Continue with Google" compact className="!font-bold" />

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-gray-50 px-2 text-gray-500">or</span>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <input
                      type="text"
                      placeholder="Mob. No."
                      value={mobile}
                      onChange={handleMobileChange}
                      className={`${
                        error
                          ? "border-red-500 focus:ring-red-400"
                          : "border-gray-300 focus:ring-red-400"
                      } w-full border px-2 py-1 mt-3 md:mt-2 rounded focus:outline-none focus:ring-2`}
                    />

                    <div className="relative w-full mt-3 md:mt-5">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={handlePasswordChange}
                        className={`${
                          error
                            ? "border-red-500 focus:ring-red-400"
                            : "border-gray-300 focus:ring-red-400"
                        } w-full border px-2 py-1 rounded focus:outline-none focus:ring-2 pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-900"
                        tabIndex={-1}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
                      </button>
                    </div>

                    {error && (
                      <p className="text-red-600 text-sm mt-1">{error}</p>
                    )}

                    <a
                      href="/forget"
                      className="block text-sm text-red-600 hover:underline mt-2"
                    >
                      Forgot password — reset your MPCPCT account
                    </a>

                    <button
                      type="submit"
                      className="w-full bg-red-600 text-white py-2 cursor-pointer rounded transition-transform duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-3"
                      disabled={
                        !!error ||
                        mobile.length === 0 ||
                        password.length === 0 ||
                        isLoading
                      }
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center">
                          <svg
                            className="animate-spin h-5 w-5 mr-2 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Logging in...
                        </span>
                      ) : (
                        "Login"
                      )}
                    </button>

                    <p className="text-center text-xs sm:text-sm mt-3 text-gray-700 font-bold">
                      No account?{" "}
                      <a href="/signup" className="text-[#290c52] font-bold underline">
                        Sign Up
                      </a>
                    </p>
                  </form>

                  <div className="border-t pt-2 mt-2">
                    <div className="text-gray-700 text-center text-xs sm:text-sm">
                      NEW USER
                    </div>
                    <a
                      href={isAuthenticated ? "/profile" : "/signup"}
                      className="block w-full mt-2 bg-pink-200 text-red-700 font-semibold py-2 cursor-pointer rounded transition-transform duration-300 hover:scale-105 hover:shadow-lg text-center text-sm"
                    >
                      {isAuthenticated ? "Go to Profile" : "Register for a free MPCPCT account"}
                    </a>
                  </div>

                  <div className="pt-2">
                    <Image
                      src="/mpc.png"
                      alt="MPCPCT logo — online exam and typing practice platform"
                      width={64}
                      height={64}
                      className="w-14 h-14 md:w-16 md:h-16 mx-auto"
                      sizes="64px"
                    />
                    <p className="text-center text-xs text-gray-600 mt-1">
                      MPCPCT - Empowering Education
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mt-18 md:mt-35 w-full bg-pink-100 bg-opacity-70 text-black p-4 rounded shadow text-sm home-info-box">
            <div className="text-center">
              <h2 className="text-2xl md:text-5xl pt-3 md:pt-5 font-semibold home-info-title">
                Welcome to our website<br />
                <span className="text-[#290c52] text-4xl">MPCPCT</span>
              </h2>
            </div>
            <div className="text-center">
              <p className="text-base md:text-xl mt-3 md:mt-6 home-info-subtitle">
                MPCPCT is a user-friendly learning website that helps you learn,
                practice, and improve your typing speed and accuracy.
              </p>
            </div>
            <div className="text-center md:text-left">
              <p className="text-sm md:text-lg mt-2 md:mt-4 md:pl-50 home-info-tip">
                <span className="font-semibold">Tip:</span>{" "}
                <span className="font-semibold text-red-600">
                  For taking a typing test on a mobile phone, connect your
                  mobile to a keyboard with an OTG cable.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}