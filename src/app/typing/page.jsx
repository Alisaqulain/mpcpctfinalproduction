"use client";
import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getLearningData, getLessonContent } from "@/lib/learningData";
import { useHindiTyping } from "@/hooks/useHindiTyping";
import { normalizeDevanagariOrder, hindiCompareKey } from "@/lib/hindiTyping";
import ReplaceNavLink from "@/components/common/ReplaceNavLink";
import { resolveUserProfileUrl, readExamUserDataFromStorage, DEFAULT_PROFILE_AVATAR } from "@/lib/userProfile";
import { formatResultDateDDMM } from "@/lib/formatResultDate";

const MIN_NET_SPEED_LEARNING = 10;
const TYPING_FONT_MIN = 12;
const TYPING_FONT_MAX = 28;
const TYPING_FONT_STEP = 2;
const TYPING_FONT_DEFAULT = 19; 
const TYPING_FONT_PORTRAIT_BONUS = 2;
const TYPING_FONT_LANDSCAPE_BONUS = -2.7; // default ~13px — slightly smaller than image 2
const LANDSCAPE_RIGHT_SIDEBAR_VW = 14;
const LANDSCAPE_RIGHT_SIDEBAR_MIN_PX = 72;
const LANDSCAPE_RIGHT_SIDEBAR_MAX_PX = 92;
const TYPING_PAGE_BG =
  "bg-[#290c52] bg-[url('/bg.jpg')] bg-cover bg-top bg-no-repeat";
const TYPING_LANDSCAPE_BG =
  "bg-[#290c52] bg-[url('/bg.jpg')] bg-cover bg-center bg-no-repeat";
/** Desktop UI scale so 100% browser zoom matches 90% zoom appearance */
const DESKTOP_UI_SCALE = 0.9;

function typingFontStyle(fontSize, lineHeight = 1.5) {
  return {
    fontSize: `${fontSize}px`,
    lineHeight,
    ["--typing-passage-size"]: `${fontSize}px`,
  };
}

function TypingCloseButton({ href, onClick, className = "" }) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Close"
        className={`inline-flex items-center justify-center px-2 py-0.5 text-[11px] md:px-4 md:py-2 md:text-sm rounded border md:rounded-md border-gray-600 text-white bg-red-500 hover:bg-red-600 font-semibold shadow md:shadow-lg transition-colors ${className}`}
      >
        Close
      </button>
    );
  }
  return (
    <ReplaceNavLink
      href={href}
      aria-label="Close"
      className={`inline-flex items-center justify-center px-2 py-0.5 text-[11px] md:px-4 md:py-2 md:text-sm rounded border md:rounded-md border-gray-600 text-white bg-red-500 hover:bg-red-600 font-semibold shadow md:shadow-lg transition-colors ${className}`}
    >
      Close
    </ReplaceNavLink>
  );
}

// Desktop View Component
function DesktopView({
  content,
  loading,
  typedText,
  handleChange,
  handleKeyDown,
  lockCaretToEnd,
  isPaused,
  isCompleted,
  renderColoredWords,
  fontSize,
  handleReset,
  togglePause,
  handleCompletion,
  startTime,
  wpm,
  accuracy,
  elapsedTime,
  correctWords,
  handleDownloadPDF,
  formatClock,
  timeRemaining,
  words,
  wrongWords,
  typedWords,
  totalTypedWords,
  backspaceCount,
  backspaceLimit,
  userName,
  userProfileUrl,
  increaseFont,
  decreaseFont,
  wordRefs,
  containerRef,
  textareaRef,
  isHindiTyping,
  showKeyboardWarning,
  setShowKeyboardWarning,
  subLanguage,
  hindiLayout,
  closeHref = "/skill_test",
  onClose,
  isLearningWordMode = false,
  lessonTitle = "",
  lessonPassed = false,
  netSpeedLearning = 0,
  hindiTyping,
  setTypedText
}) {
  return (
    <>
      <div className="flex flex-col-reverse lg:flex-row gap-6">
        {/* Typing Area */}
        <div className="w-[90%] lg:w-[110%] mx-auto mt-4">
          <div className="bg-white pt-1 px-2 pb-2 lg:pt-1 lg:px-3 lg:pb-3 md:pt-1.5 md:px-6 md:pb-6 mr-10 rounded-xl shadow-lg ml-5 mt-[-25]">
            {/* Results Display */}
            {isCompleted && (
              <div className="mb-6 bg-green-50 p-4 rounded-lg border-2 border-green-500">
                {isLearningWordMode ? (
                  <>
                    <h2 className="text-xl font-bold text-green-800 mb-3">Lesson Complete</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{netSpeedLearning}</div>
                        <div className="text-sm text-green-700">Net Speed (WPM)</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{wpm}</div>
                        <div className="text-sm text-green-700">WPM</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                        <div className="text-sm text-green-700">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{formatClock(elapsedTime)}</div>
                        <div className="text-sm text-green-700">Time</div>
                      </div>
                    </div>
                    {lessonPassed ? (
                      <p className="text-green-700 font-semibold mb-4">You reached net speed {netSpeedLearning} (≥ {MIN_NET_SPEED_LEARNING}). The next word lesson is now unlocked.</p>
                    ) : (
                      <p className="text-amber-700 font-semibold mb-4">Net speed must be at least {MIN_NET_SPEED_LEARNING} to unlock the next word lesson (only word typing in Learning). Your net speed: {netSpeedLearning}. Practice again to improve.</p>
                    )}
                    <div className="flex gap-3 justify-center">
                      <ReplaceNavLink href={closeHref} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold inline-block">Back to Learning</ReplaceNavLink>
                      <button onClick={handleReset} className="bg-[#290c52] hover:opacity-90 text-white px-6 py-2 rounded-lg font-semibold">Try Again</button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-green-800 mb-3">Test Completed!</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{wpm}</div>
                        <div className="text-sm text-green-700">WPM</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                        <div className="text-sm text-green-700">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{formatClock(elapsedTime)}</div>
                        <div className="text-sm text-green-700">Time</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{correctWords.length}</div>
                        <div className="text-sm text-green-700">Correct</div>
                      </div>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <button onClick={handleDownloadPDF} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold">Download PDF</button>
                      <button onClick={handleReset} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold">Try Again</button>
                    </div>
                  </>
                )}
              </div>
            )}

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p>Loading exercise content...</p>
              </div>
            ) : content.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No content available for this exercise.</p>
              </div>
            ) : (
              <>
                  <div
                    ref={containerRef}
                    className={`typing-passage-font select-none leading-relaxed overflow-y-auto min-h-[100px] max-h-[100px] lg:min-h-[200px] lg:max-h-[250px] mt-0 pt-0 break-words w-full${isHindiTyping ? " hindi-text" : " font-sans"}`}
                    lang={isHindiTyping ? "hi" : undefined}
                    style={{
                      ...typingFontStyle(fontSize),
                      width: "100%",
                      maxWidth: "100%",
                    }}
                  >
                  {renderColoredWords()}
                </div>
                {/* Keyboard Warning for Hindi */}
                {isHindiTyping && showKeyboardWarning && (
                  <div className="mt-2 mb-2 bg-red-100 border-2 border-red-500 rounded-lg p-3 animate-pulse">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 flex-1">
                        <span className="text-2xl">⚠️</span>
                        <div className="flex-1">
                          <p className="text-red-800 font-bold text-sm mb-1">English Keyboard Detected!</p>
                          <p className="text-red-700 text-xs mb-2">
                            Please switch to <strong>Hindi ({subLanguage || "Remington Gail"})</strong> keyboard:
                          </p>
                          <div className="space-y-1 text-[10px] text-red-700">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">💻 Laptop/PC:</span>
                              <span>Press <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Windows+Space</kbd> or <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Ctrl+Shift</kbd></span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">📱 Mobile:</span>
                              <span>Long press <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Space</kbd> key → Select Hindi keyboard</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowKeyboardWarning(false)}
                        className="text-red-600 hover:text-red-800 font-bold text-xl flex-shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )}
                <textarea
                  ref={textareaRef}
                  value={typedText}
                  onInput={handleChange}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  onSelect={lockCaretToEnd}
                  onMouseUp={lockCaretToEnd}
                  onDrop={(e) => e.preventDefault()}
                  onKeyUp={isHindiTyping && hindiTyping ? (ev) => hindiTyping.handleKeyUp(ev, typedText, setTypedText) : undefined}
                  onFocus={(e) => {
                    // Auto-activate Hindi IME on focus (for mobile devices)
                    if (isHindiTyping) {
                      e.target.setAttribute('lang', 'hi');
                      e.target.setAttribute('inputmode', 'text');
                      e.target.setAttribute('x-ms-ime-mode', 'active');
                    }
                  }}
                  onCompositionStart={() => {
                    if (isHindiTyping) {
                      setShowKeyboardWarning(false);
                    }
                  }}
                  disabled={isPaused || isCompleted}
                  className={`typing-input-font w-full min-h-[100px] max-h-[100px] lg:min-h-[180px] lg:max-h-[220px] p-2 border-t border-gray-400 rounded-md focus:outline-none mt-1 disabled:opacity-50${isHindiTyping ? " hindi-text" : ""}`}
                  placeholder={isHindiTyping ? `Start typing in Hindi (${hindiLayout === 'inscript' ? 'InScript' : 'Remington'} layout)...` : "Start typing here..."}
                  lang={isHindiTyping ? "hi" : undefined}
                  inputMode={isHindiTyping ? "text" : undefined}
                  style={{
                    ...typingFontStyle(fontSize),
                    width: "100%",
                    maxWidth: "100%",
                  }}
                  autoFocus
                />
              </>
            )}
          </div>
          <div className="flex justify-center mt-5 gap-6 flex-wrap">
            <button
              onClick={handleReset}
              className="bg-pink-500 text-lg cursor-pointer hover:bg-orange-500 text-white px-8 py-1 rounded shadow"
            >
              Reset
            </button>
            <button
              onClick={togglePause}
              disabled={isCompleted}
              className="bg-blue-600 cursor-pointer text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-1 rounded shadow"
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
            <button
              onClick={handleCompletion}
              disabled={!startTime || isCompleted}
              className="bg-green-600 hover:bg-green-700 cursor-pointer text-lg disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-1 rounded shadow font-semibold"
            >
              Submit
            </button>
          </div>
        </div>

        {/* Sidebar - desktop: minimal top padding so profile/timer at top; mobile: fixed overlay */}
        <div className="desktop-typing-sidebar w-full lg:w-[20%] text-white p-3 fixed top-0 mt-[-15] left-0 z-50 bg-[#290c52] bg-[url('/bg.jpg')] bg-cover bg-top bg-no-repeat lg:static lg:bg-none lg:bg-transparent lg:pt-4 lg:mt-0">
          <div className="flex flex-col items-center space-y-1 mt-[-18] lg:mt-0">
            <div className="mb-4">
              <img
                src={userProfileUrl}
                alt={userName}
                className="w-20 h-20 md:w-30 md:h-25 rounded-md border-2 border-white"
                onError={(e) => {
                  e.target.src = DEFAULT_PROFILE_AVATAR;
                }}
              />
              <p className="font-semibold text-xs text-center">{userName}</p>
             
            </div>

            <div className="w-24 h-9 rounded-lg overflow-hidden mx-auto text-center mt-2 shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)]">
              <div className="bg-black text-white text-[10px] font-semibold py-[1px]">Time</div>
              <div className="bg-white text-black text-sm font-bold">
                {isCompleted ? formatClock(elapsedTime) : formatClock(timeRemaining)}
              </div>
            </div>
            <div className="flex grid-cols-1 gap-y-3 mt-2 gap-x-4 md:gap-x-15 lg:gap-x-15 mr-0 md:mr-10 w-[70%] md:w-full text-center lg:landscape:grid lg:grid-cols-2">
              {[{ label: "Correct", value: correctWords.length, color: "text-green-600" },
                { label: "Wrong", value: wrongWords.length, color: "text-red-500" },
                { label: "Total", value: totalTypedWords, color: "text-[#290c52]" },
                { label: "Backspace", value: backspaceCount, color: "text-blue-500" }].map(({ label, value, color }, i) => (
                  <div key={i} className="w-full sm:w-24 h-9 rounded-lg overflow-hidden mx-auto shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)]">
                    <div className="bg-black text-white text-[10px] font-semibold py-[1px]">{label}</div>
                    <div className={`bg-white ${color} text-sm font-bold`}>{value}</div>
                  </div>
                ))}
            </div>
            {isCompleted && (
              <div className="mt-3 text-center">
                <div className="bg-white text-black px-4 py-2 rounded-lg shadow-md">
                  <div className="text-xs font-semibold mb-1">Accuracy</div>
                  <div className="text-lg font-bold text-green-600">{accuracy}%</div>
                </div>
              </div>
            )}

            {/* Speedometer */}
            <div className="hidden lg:block mt-4">
              <div className="border-6 border-black rounded-full mt-2">
                <div className="relative w-24 h-24 bg-black rounded-full border-4 border-white flex items-center justify-center">
                  <div className="absolute left-1 text-red-500 text-[8px] font-bold tracking-widest">SPEED</div>
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <line
                      x1="50"
                      y1="50"
                      x2={50 + 42 * Math.cos((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                      y2={50 + 42 * Math.sin((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                      stroke="red"
                      strokeWidth="2"
                    />
                    {Array.from({ length: 9 }).map((_, i) => {
                      const startAngle = (-Math.PI * 5) / 6;
                      const endAngle = (Math.PI * 5) / 6;
                      const angle = startAngle + (i / 8) * (endAngle - startAngle);
                      const x = 50 + 40 * Math.cos(angle);
                      const y = 50 + 42 * Math.sin(angle);
                      return (
                        <text key={i} x={x} y={y} fontSize="10" fill="white" textAnchor="middle" dominantBaseline="middle">
                          {(i + 1) * 10}
                        </text>
                      );
                    })}
                  </svg>
                  <span className="absolute bottom-5 text-red-500 font-bold text-xs">{wpm}</span>
                </div>
              </div>
            </div>

            <div className="hidden md:flex flex-col items-center justify-center gap-1">
              <p className="text-center text-sm mb-1">Font Size</p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={decreaseFont}
                  aria-label="Decrease font size"
                  className="bg-white text-red-600 font-bold border-3 cursor-pointer border-black text-xs rounded-md flex items-center justify-center touch-manipulation box-border hover:bg-gray-100"
                  style={{ minWidth: "56px", minHeight: "36px", padding: "8px 16px" }}
                >
                  A -
                </button>
                <button
                  type="button"
                  onClick={increaseFont}
                  aria-label="Increase font size"
                  className="bg-white text-green-600 font-bold cursor-pointer border-3 border-black text-xs rounded-md flex items-center justify-center touch-manipulation box-border hover:bg-gray-100"
                  style={{ minWidth: "56px", minHeight: "36px", padding: "8px 16px" }}
                >
                  A +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Portrait View Component (Mobile Portrait)
function PortraitView({
  content,
  loading,
  typedText,
  handleChange,
  handleKeyDown,
  lockCaretToEnd,
  isPaused,
  isCompleted,
  renderColoredWords,
  fontSize,
  handleReset,
  togglePause,
  handleCompletion,
  startTime,
  wpm,
  accuracy,
  elapsedTime,
  correctWords,
  handleDownloadPDF,
  formatClock,
  timeRemaining,
  words,
  wrongWords,
  typedWords,
  totalTypedWords,
  backspaceCount,
  backspaceLimit,
  userName,
  userProfileUrl,
  wordRefs,
  containerRef,
  increaseFont,
  decreaseFont,
  textareaRef,
  isHindiTyping,
  showKeyboardWarning,
  setShowKeyboardWarning,
  subLanguage,
  hindiLayout,
  closeHref = "/skill_test",
  onClose,
  isLearningWordMode = false,
  lessonTitle = "",
  lessonPassed = false,
  netSpeedLearning = 0,
  hindiTyping,
  setTypedText
}) {
  return (
    <>
      {/* Upper fixed — profile, stats, timer, speedometer */}
      <div className="portrait-top-panel w-full text-white p-3 fixed top-0 mt-[-15] left-0 z-50 bg-[#290c52] bg-[url('/bg.jpg')] bg-cover bg-top bg-no-repeat">
          <div className="flex flex-col items-center space-y-1 mt-[-18]">
            {/* Left: profile + A- (aligned row with speedometer + A+) */}
            <div className="absolute top-10 left-2 z-50 flex flex-col items-center w-20 pointer-events-auto">
              <div
                className="flex flex-col items-center w-full"
                style={{ minHeight: "6.25rem" }}
              >
                <img
                  src={userProfileUrl}
                  alt={userName}
                  className="w-20 h-20 md:w-30 md:h-25 rounded-md border-2 border-white"
                  onError={(e) => {
                    e.target.src = DEFAULT_PROFILE_AVATAR;
                  }}
                />
                <p className="font-semibold text-xs text-center mt-0.5 leading-tight">
                  {userName}
                </p>
              </div>
              <button
                type="button"
                onClick={decreaseFont}
                aria-label="Decrease font size"
                className="bg-white mt-1.5 w-full text-red-600 border-3 border-black rounded-md flex items-center justify-center text-xs font-bold touch-manipulation cursor-pointer hover:bg-gray-100 active:bg-gray-200 box-border"
                style={{
                  height: "32px",
                  minHeight: "32px",
                  minWidth: "52px",
                  padding: 0,
                }}
              >
                A -
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-10 w-[40%] md:w-full text-center">
              {[{ label: "Correct", value: correctWords.length, color: "text-green-600" },
                { label: "Wrong", value: wrongWords.length, color: "text-red-500" },
                { label: "Total", value: totalTypedWords, color: "text-[#290c52]" },
                { label: "Backspace", value: backspaceCount, color: "text-blue-500" }].map(({ label, value, color }, i) => (
                  <div key={i} className="w-full h-9 rounded-lg overflow-hidden shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)]">
                    <div className="bg-black text-white text-[10px] font-semibold py-[1px]">{label}</div>
                    <div className={`bg-white ${color} text-sm font-bold`}>{value}</div>
                  </div>
                ))}
            </div>
            <div className="w-[40%] h-9 rounded-lg overflow-hidden mx-auto text-center mt-3 md:mt-5 pt-0 md:pt-0 shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)]">
              <div className="bg-black text-white text-[10px] font-semibold py-[1px]">Time</div>
              <div className="bg-white text-black text-sm font-bold">
                {isCompleted ? formatClock(elapsedTime) : formatClock(timeRemaining)}
              </div>
            </div>
            {isCompleted && (
              <div className="mt-3 text-center">
                <div className="bg-white text-black px-4 py-2 rounded-lg shadow-md">
                  <div className="text-xs font-semibold mb-1">Accuracy</div>
                  <div className="text-lg font-bold text-green-600">{accuracy}%</div>
                </div>
              </div>
            )}

            {/* Right: speedometer + A+ (same top as profile column) */}
            <div className="absolute top-8 right-2 z-50 flex flex-col items-center w-20 pointer-events-auto">
              <div
                className="flex flex-col items-center justify-center w-full"
                style={{ minHeight: "6.25rem" }}
              >
                <div className="border-6 border-black rounded-full">
                  <div className="relative w-20 h-20 bg-black rounded-full border-4 border-white flex items-center justify-center">
                    <div className="absolute left-1 text-red-500 text-[8px] font-bold tracking-widest">
                      SPEED
                    </div>
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      <line
                        x1="50"
                        y1="50"
                        x2={50 + 42 * Math.cos((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                        y2={50 + 42 * Math.sin((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                        stroke="red"
                        strokeWidth="2"
                      />
                      {Array.from({ length: 9 }).map((_, i) => {
                        const startAngle = (-Math.PI * 5) / 6;
                        const endAngle = (Math.PI * 5) / 6;
                        const angle =
                          startAngle + (i / 8) * (endAngle - startAngle);
                        const x = 50 + 40 * Math.cos(angle);
                        const y = 50 + 42 * Math.sin(angle);
                        return (
                          <text
                            key={i}
                            x={x}
                            y={y}
                            fontSize="10"
                            fill="white"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {(i + 1) * 10}
                          </text>
                        );
                      })}
                    </svg>
                    <span className="absolute bottom-5 text-red-500 font-bold text-xs">
                      {wpm}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={increaseFont}
                aria-label="Increase font size"
                className="bg-white mt-1.5 w-full text-green-600 border-3 border-black rounded-md flex items-center justify-center text-xs font-bold touch-manipulation cursor-pointer hover:bg-gray-100 active:bg-gray-200 box-border"
                style={{
                  height: "32px",
                  minHeight: "32px",
                  minWidth: "52px",
                  padding: 0,
                }}
              >
                A +
              </button>
            </div>
          </div>
        </div>

      {/* Lower fixed — typing area + buttons */}
      <div className="portrait-bottom-panel fixed left-0 right-0 z-40 w-full pb-2">
        <div className="portrait-bottom-inner w-[90%] mx-auto h-full flex flex-col min-h-0">
          <div className="portrait-white-box bg-white pt-1 px-4 pb-4 md:pt-1.5 md:px-6 md:pb-6 mr-10 rounded-xl shadow-lg w-full flex flex-col flex-1 min-h-0">
            {isCompleted && (
              <div className="mb-6 bg-green-50 p-4 rounded-lg border-2 border-green-500">
                {isLearningWordMode ? (
                  <>
                    <h2 className="text-xl font-bold text-green-800 mb-3">Lesson Complete</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{netSpeedLearning}</div>
                        <div className="text-sm text-green-700">Net Speed (WPM)</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{wpm}</div>
                        <div className="text-sm text-green-700">WPM</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                        <div className="text-sm text-green-700">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{formatClock(elapsedTime)}</div>
                        <div className="text-sm text-green-700">Time</div>
                      </div>
                    </div>
                    {lessonPassed ? (
                      <p className="text-green-700 font-semibold mb-4">You reached net speed {netSpeedLearning} (≥ {MIN_NET_SPEED_LEARNING}). The next word lesson is now unlocked.</p>
                    ) : (
                      <p className="text-amber-700 font-semibold mb-4">Net speed must be at least {MIN_NET_SPEED_LEARNING} to unlock the next word lesson (only word typing in Learning). Your net speed: {netSpeedLearning}. Practice again to improve.</p>
                    )}
                    <div className="flex gap-3 justify-center">
                      <ReplaceNavLink href={closeHref} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold inline-block">Back to Learning</ReplaceNavLink>
                      <button onClick={handleReset} className="bg-[#290c52] hover:opacity-90 text-white px-6 py-2 rounded-lg font-semibold">Try Again</button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-green-800 mb-3">Test Completed!</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{wpm}</div>
                        <div className="text-sm text-green-700">WPM</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{accuracy}%</div>
                        <div className="text-sm text-green-700">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{formatClock(elapsedTime)}</div>
                        <div className="text-sm text-green-700">Time</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{correctWords.length}</div>
                        <div className="text-sm text-green-700">Correct</div>
                      </div>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <button onClick={handleDownloadPDF} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold">Download PDF</button>
                      <button onClick={handleReset} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold">Try Again</button>
                    </div>
                  </>
                )}
              </div>
            )}

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p>Loading exercise content...</p>
              </div>
            ) : content.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No content available for this exercise.</p>
              </div>
            ) : (
              <div className="portrait-typing-content flex flex-col flex-1 min-h-0">
                <div
                  ref={containerRef}
                  className={`typing-passage-font select-none portrait-passage-scroll leading-relaxed overflow-y-auto mt-0 pt-0 break-words w-full flex-1 min-h-0${isHindiTyping ? " hindi-text" : " font-sans"}`}
                  lang={isHindiTyping ? "hi" : undefined}
                  style={{
                    ...typingFontStyle(fontSize + TYPING_FONT_PORTRAIT_BONUS),
                    width: "100%",
                    maxWidth: "100%",
                    overscrollBehavior: "contain",
                  }}
                >
                  {renderColoredWords()}
                </div>
                {isHindiTyping && showKeyboardWarning && (
                  <div className="mt-2 mb-2 bg-red-100 border-2 border-red-500 rounded-lg p-3 animate-pulse">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 flex-1">
                        <span className="text-2xl">⚠️</span>
                        <div className="flex-1">
                          <p className="text-red-800 font-bold text-sm mb-1">English Keyboard Detected!</p>
                          <p className="text-red-700 text-xs mb-2">
                            Please switch to <strong>Hindi ({subLanguage || "Remington Gail"})</strong> keyboard:
                          </p>
                          <div className="space-y-1 text-[10px] text-red-700">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">💻 Laptop/PC:</span>
                              <span>Press <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Windows+Space</kbd> or <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Ctrl+Shift</kbd></span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">📱 Mobile:</span>
                              <span>Long press <kbd className="bg-white px-1.5 py-0.5 rounded border border-red-300 font-mono">Space</kbd> key → Select Hindi keyboard</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowKeyboardWarning(false)}
                        className="text-red-600 hover:text-red-800 font-bold text-xl flex-shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )}
                <textarea
                  ref={textareaRef}
                  value={typedText}
                  onInput={handleChange}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  onSelect={lockCaretToEnd}
                  onMouseUp={lockCaretToEnd}
                  onDrop={(e) => e.preventDefault()}
                  onKeyUp={isHindiTyping && hindiTyping ? (ev) => hindiTyping.handleKeyUp(ev, typedText, setTypedText) : undefined}
                  onFocus={(e) => {
                    if (isHindiTyping) {
                      e.target.setAttribute('lang', 'hi');
                      e.target.setAttribute('inputmode', 'text');
                      e.target.setAttribute('x-ms-ime-mode', 'active');
                    }
                  }}
                  onCompositionStart={() => {
                    if (isHindiTyping) {
                      setShowKeyboardWarning(false);
                    }
                  }}
                  disabled={isPaused || isCompleted}
                  className={`typing-input-font portrait-typing-input w-full flex-1 min-h-0 p-2 border-t border-gray-400 rounded-md focus:outline-none mt-3 disabled:opacity-50${isHindiTyping ? " hindi-text" : ""}`}
                  placeholder={isHindiTyping ? "Start typing in Hindi (हिंदी में टाइप करें)..." : "Start typing here..."}
                  lang={isHindiTyping ? "hi" : undefined}
                  inputMode={isHindiTyping ? "text" : undefined}
                  style={{
                    ...typingFontStyle(fontSize + TYPING_FONT_PORTRAIT_BONUS),
                    width: "100%",
                    maxWidth: "100%",
                    overflowY: "auto",
                    resize: "none",
                    lineHeight: 1.4,
                  }}
                  autoFocus
                />
              </div>
            )}
          </div>
          <div className="flex justify-center mt-3 gap-4 flex-wrap shrink-0">
            <button
              onClick={handleCompletion}
              disabled={!startTime || isCompleted}
              className="bg-green-600 hover:bg-green-700 cursor-pointer text-lg disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-1 rounded shadow font-semibold w-full"
            >
              Submit
            </button>
            <button
              onClick={handleReset}
              className="bg-pink-500 text-lg cursor-pointer hover:bg-orange-500 text-white px-8 py-1 rounded shadow"
            >
              Reset
            </button>
            <button
              onClick={togglePause}
              disabled={isCompleted}
              className="bg-blue-600 cursor-pointer text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-1 rounded shadow"
            >
              {isPaused ? "Resume" : "Pause"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// Landscape View Component (Mobile Landscape) - layout matches provided reference; desktop/portrait unchanged
function LandscapeView({
  content,
  loading,
  typedText,
  handleChange,
  handleKeyDown,
  lockCaretToEnd,
  isPaused,
  isCompleted,
  renderColoredWords,
  fontSize,
  handleReset,
  togglePause,
  handleCompletion,
  startTime,
  wpm,
  accuracy,
  elapsedTime,
  correctWords,
  handleDownloadPDF,
  formatClock,
  timeRemaining,
  words,
  wrongWords,
  typedWords,
  totalTypedWords,
  backspaceCount,
  backspaceLimit,
  userName,
  userProfileUrl,
  wordRefs,
  containerRef,
  increaseFont,
  decreaseFont,
  textareaRef,
  isHindiTyping,
  showKeyboardWarning,
  setShowKeyboardWarning,
  subLanguage,
  hindiLayout,
  closeHref = "/skill_test",
  onClose,
  isLearningWordMode = false,
  lessonTitle = "",
  lessonPassed = false,
  netSpeedLearning = 0,
  hindiTyping,
  setTypedText
}) {
  return (
    <>
      <div
        aria-hidden
        className="landscape-right-bright-bg fixed top-0 right-0 bottom-0 pointer-events-none z-[1]"
        style={{
          width: `${LANDSCAPE_RIGHT_SIDEBAR_VW}vw`,
          minWidth: `${LANDSCAPE_RIGHT_SIDEBAR_MIN_PX}px`,
          maxWidth: `${LANDSCAPE_RIGHT_SIDEBAR_MAX_PX}px`,
          backgroundImage: "url('/dd1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="landscape-close-link fixed md:hidden right-2 top-2 z-[9999] border-2 border-gray-600 text-white bg-red-500 hover:bg-red-600 rounded-md shadow-lg lowercase font-semibold"
          style={{
            padding: "0.8vh 2vw",
            fontSize: "clamp(9px, 1.8vw, 12px)",
            minHeight: "4vh",
          }}
        >
          close
        </button>
      ) : (
        <ReplaceNavLink
          href={closeHref}
          aria-label="Close"
          className="landscape-close-link fixed md:hidden right-2 top-2 z-[9999] border-2 border-gray-600 text-white bg-red-500 hover:bg-red-600 rounded-md shadow-lg lowercase font-semibold"
          style={{
            padding: "0.8vh 2vw",
            fontSize: "clamp(9px, 1.8vw, 12px)",
            minHeight: "4vh",
          }}
        >
          close
        </ReplaceNavLink>
      )}
      <div className="landscape-mobile-view relative z-10 flex flex-col w-full h-full min-h-0 overflow-hidden bg-transparent">
        {/* Stats row — centered at top */}
        <div className="landscape-stats-row flex justify-center items-center gap-2 sm:gap-3 w-full shrink-0 pt-1 pb-1 px-2 bg-transparent">
          {[
            { label: "Correct", value: correctWords.length, color: "text-green-600" },
            { label: "Wrong", value: wrongWords.length, color: "text-red-500" },
            { label: "Total", value: totalTypedWords, color: "text-[#290c52]" },
            { label: "Backspace", value: backspaceCount, color: "text-blue-500" },
          ].map(({ label, value, color }, i) => (
            <div
              key={i}
              className="w-[4.5rem] sm:w-24 h-9 rounded-lg overflow-hidden text-center shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)] shrink-0"
            >
              <div className="bg-black text-white text-[10px] font-semibold py-[1px]">{label}</div>
              <div className={`bg-white ${color} text-sm font-bold`}>{value}</div>
            </div>
          ))}
        </div>

        {/* Three columns: profile | typing | speed + font */}
        <div className="landscape-main-row flex flex-1 min-h-0 w-full px-1 pb-1 bg-transparent">
          {/* Left — profile + timer */}
          <div className="landscape-left-col flex flex-col items-center w-[14vw] min-w-[68px] max-w-[88px] shrink-0 pt-1 gap-1 bg-transparent">
            <img
              src={userProfileUrl}
              alt={userName}
              className="rounded-md border-2 border-white object-cover landscape-profile-img"
              style={{ width: "clamp(52px, 11vw, 72px)", height: "clamp(52px, 11vw, 72px)" }}
              onError={(e) => {
                e.target.src = DEFAULT_PROFILE_AVATAR;
              }}
            />
            <p
              className="font-semibold text-center text-white leading-tight landscape-profile-name"
              style={{ fontSize: "clamp(8px, 1.2vw, 10px)" }}
            >
              {userName}
            </p>
            <div className="w-full max-w-[5.5rem] h-9 rounded-lg overflow-hidden text-center shadow-[0_1px_8px_white,0_2px_6px_silver,0_4px_10px_rgba(0,0,0,0.7)]">
              <div className="bg-black text-white text-[10px] font-semibold py-[1px]">Time</div>
              <div className="bg-white text-black text-sm font-bold">
                {isCompleted ? formatClock(elapsedTime) : formatClock(timeRemaining)}
              </div>
            </div>
          </div>

          {/* Center — typing box + action buttons */}
          <div className="landscape-center-col landscape-mobile-typing-area flex flex-1 flex-col items-center min-w-0 min-h-0 px-2 bg-transparent">
            <div
              className="landscape-typing-white-box bg-white rounded-xl shadow-lg w-[92%] max-w-full mx-auto flex flex-col min-h-0 overflow-hidden flex-1"
              style={{ padding: "0.15rem 0.65rem 0.35rem" }}
            >
              {isCompleted && (
                <div className="mb-2 bg-green-50 p-2 rounded-lg border-2 border-green-500 shrink-0">
                  <h2 className="text-sm font-bold text-green-800 mb-2">Test Completed!</h2>
                  <div className="grid grid-cols-4 gap-1 mb-2 text-center">
                    <div>
                      <div className="text-base font-bold text-green-600">{wpm}</div>
                      <div className="text-[10px] text-green-700">WPM</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-green-600">{accuracy}%</div>
                      <div className="text-[10px] text-green-700">Accuracy</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-green-600">{formatClock(elapsedTime)}</div>
                      <div className="text-[10px] text-green-700">Time</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-green-600">{correctWords.length}</div>
                      <div className="text-[10px] text-green-700">Correct</div>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={handleDownloadPDF}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-semibold"
                    >
                      Download PDF
                    </button>
                    <button
                      onClick={handleReset}
                      className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-xs font-semibold"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="text-center py-6">
                  <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-gray-900 mx-auto mb-2" />
                  <p className="text-xs">Loading exercise content...</p>
                </div>
              ) : content.length === 0 ? (
                <div className="text-center py-6 text-gray-500 text-xs">
                  <p>No content available for this exercise.</p>
                </div>
              ) : (
                <div className="landscape-typing-split flex flex-col flex-1 min-h-0 w-full">
                  <div
                    ref={containerRef}
                    className={`typing-passage-font select-none landscape-typing-passage overflow-y-auto break-words w-full min-h-0 mt-0 pt-0${isHindiTyping ? " hindi-text leading-relaxed" : " font-sans leading-tight"}`}
                    lang={isHindiTyping ? "hi" : undefined}
                    style={{
                      ...typingFontStyle(fontSize + TYPING_FONT_LANDSCAPE_BONUS, 1.25),
                      width: "100%",
                      overscrollBehavior: "contain",
                    }}
                  >
                    {renderColoredWords(true)}
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={typedText}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    onSelect={lockCaretToEnd}
                    onMouseUp={lockCaretToEnd}
                    onDrop={(e) => e.preventDefault()}
                    disabled={isPaused || isCompleted}
                    className={`typing-input-font landscape-typing-input-field w-full p-1.5 border-t border-gray-400 rounded-md focus:outline-none mt-1 disabled:opacity-50 min-h-0${isHindiTyping ? " hindi-text" : ""}`}
                    placeholder="Type Here..."
                    style={{
                      ...typingFontStyle(fontSize + TYPING_FONT_LANDSCAPE_BONUS, 1.35),
                      width: "100%",
                      overflowY: "auto",
                      resize: "none",
                    }}
                    autoFocus
                  />
                </div>
              )}
            </div>

            <div className="flex justify-center items-center gap-2 mt-1 shrink-0 w-full flex-wrap">
              <button
                onClick={handleReset}
                className="bg-pink-500 cursor-pointer hover:bg-orange-500 text-white px-5 py-1 rounded shadow text-sm font-semibold"
              >
                Reset
              </button>
              <button
                onClick={togglePause}
                disabled={isCompleted}
                className="bg-blue-600 cursor-pointer hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-1 rounded shadow text-sm font-semibold"
              >
                {isPaused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={handleCompletion}
                disabled={!startTime || isCompleted}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-1 rounded shadow text-sm font-semibold"
              >
                Submit
              </button>
            </div>
          </div>

          {/* Right — speedometer + font size (A+ on top, A- below) */}
          <div className={`landscape-right-col landscape-mobile-sidebar relative flex flex-col items-center w-[${LANDSCAPE_RIGHT_SIDEBAR_VW}vw] min-w-[${LANDSCAPE_RIGHT_SIDEBAR_MIN_PX}px] max-w-[${LANDSCAPE_RIGHT_SIDEBAR_MAX_PX}px] shrink-0 self-stretch pt-0 gap-1 text-white overflow-hidden bg-transparent`}>
            <div className="relative z-[1] flex flex-col items-center w-full gap-1 pt-1">
            <div className="landscape-speedometer-outer border-[4px] border-black rounded-full">
              <div
                className="landscape-speedometer-inner relative bg-black rounded-full border-[4px] border-white flex items-center justify-center"
                style={{ width: "clamp(52px, 11vw, 72px)", height: "clamp(52px, 11vw, 72px)" }}
              >
                <div
                  className="absolute left-0.5 text-red-500 font-bold tracking-widest"
                  style={{ fontSize: "clamp(5px, 0.9vw, 7px)" }}
                >
                  SPEED
                </div>
                <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
                  <line
                    x1="50"
                    y1="50"
                    x2={50 + 42 * Math.cos((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                    y2={50 + 42 * Math.sin((wpm / 90) * (Math.PI * 1.5) - Math.PI)}
                    stroke="red"
                    strokeWidth="2"
                  />
                  {Array.from({ length: 9 }).map((_, i) => {
                    const startAngle = (-Math.PI * 5) / 6;
                    const endAngle = (Math.PI * 5) / 6;
                    const angle = startAngle + (i / 8) * (endAngle - startAngle);
                    const x = 50 + 40 * Math.cos(angle);
                    const y = 50 + 42 * Math.sin(angle);
                    return (
                      <text
                        key={i}
                        x={x}
                        y={y}
                        fontSize="10"
                        fill="white"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {(i + 1) * 10}
                      </text>
                    );
                  })}
                </svg>
                <span
                  className="absolute bottom-3 text-red-500 font-bold"
                  style={{ fontSize: "clamp(8px, 1.2vw, 10px)" }}
                >
                  {wpm}
                </span>
              </div>
            </div>

            <p className="text-white text-[10px] font-semibold mt-3 mb-0 landscape-font-label">Font size</p>
            <div className="flex flex-col items-center gap-1 w-full px-1 landscape-font-controls mt-1">
              <button
                type="button"
                onClick={increaseFont}
                aria-label="Increase font size"
                className="landscape-font-btn bg-white w-full text-green-600 font-bold border-2 border-black rounded-md flex items-center justify-center touch-manipulation cursor-pointer hover:bg-gray-100 active:bg-gray-200"
                style={{ height: "32px", fontSize: "clamp(10px, 1.5vw, 12px)" }}
              >
                A +
              </button>
              <button
                type="button"
                onClick={decreaseFont}
                aria-label="Decrease font size"
                className="landscape-font-btn bg-white w-full text-red-600 font-bold border-2 border-black rounded-md flex items-center justify-center touch-manipulation cursor-pointer hover:bg-gray-100 active:bg-gray-200"
                style={{ height: "32px", fontSize: "clamp(10px, 1.5vw, 12px)" }}
              >
                A -
              </button>
            </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function TypingTutorForm() {
  const searchParams = useSearchParams();
  const exerciseId = searchParams.get("exercise");
  const lessonId = searchParams.get("lesson");
  const sectionId = searchParams.get("section");
  const fromLearning = searchParams.get("from");
  const isLearningWordMode = fromLearning === "learning" && !!lessonId;

  const language = searchParams.get("language") || "english";
  const subLanguage = searchParams.get("subLanguage") || "";
  const duration = parseInt(searchParams.get("duration")) || 5;
  const backspace = searchParams.get("backspace") || "OFF";
  const effectiveBackspace = isLearningWordMode ? "OFF" : backspace;

  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [learningData, setLearningData] = useState(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [sectionName, setSectionName] = useState("");
  const [lessonPassed, setLessonPassed] = useState(false);
  const [netSpeedLearning, setNetSpeedLearning] = useState(0);

  // Fetch lesson content when in learning word mode (from /learning hub)
  useEffect(() => {
    if (!isLearningWordMode) return;
    if (!lessonId) {
      setLoading(false);
      return;
    }

    const fetchLessonContent = async () => {
      try {
        const res = await fetch('/api/learning?' + new Date().getTime());
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = await res.json();
        const section = data.sections?.find((s) => s.id === sectionId);
        const found = section?.lessons?.find((l) => l.id === lessonId);
        if (found) {
          setLessonTitle(found.title || "");
          setSectionName(section?.name || "");
          let contentKey = "english";
          if (language === "hindi") {
            contentKey = subLanguage.toLowerCase().includes("inscript") ? "hindi_inscript" : "hindi_ramington";
          }
          const text = (found.content?.[contentKey] || found.content?.english || "").trim();
          if (text) {
            const normalized = text.replace(/\r\n/g, " ").replace(/\r/g, " ").replace(/\n/g, " ").replace(/\s+/g, " ").trim();
            setContent([normalized]);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLessonContent();
  }, [isLearningWordMode, lessonId, sectionId, language, subLanguage]);

  // Fetch exercise content from API (skill test mode)
  useEffect(() => {
    if (isLearningWordMode || !exerciseId) {
      if (!isLearningWordMode) setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch skill test data
        const res = await fetch('/api/skill-test?' + new Date().getTime());
        if (res.ok) {
          const data = await res.json();
          setLearningData(data);
          const exercise = data.exercises?.find(e => e.id === exerciseId);
          
          if (exercise) {
            let exerciseContent = "";
            
            // If exercise is linked to a lesson, use lesson content
            if (exercise.lessonId) {
              // Fetch learning data for lesson content
              try {
                const learningRes = await fetch('/api/learning?' + new Date().getTime());
                if (learningRes.ok) {
                  const learningData = await learningRes.json();
                  // Find the lesson
                  for (const section of learningData.sections || []) {
                    const lesson = section.lessons?.find(l => l.id === exercise.lessonId);
                    if (lesson) {
                      const languageKey = language.toLowerCase();
                      const subLangKey = subLanguage.toLowerCase().includes("ramington")
                        ? "ramington"
                        : subLanguage.toLowerCase().includes("inscript")
                        ? "inscript"
                        : "";
                      exerciseContent = getLessonContent(lesson, languageKey, subLangKey) || "";
                      break;
                    }
                  }
                } else {
                  // Fallback to local data
                  const localData = getLearningData();
                  setLearningData(localData);
                  for (const section of localData.sections || []) {
                    const lesson = section.lessons?.find(l => l.id === exercise.lessonId);
                    if (lesson) {
                      const languageKey = language.toLowerCase();
                      const subLangKey = subLanguage.toLowerCase().includes("ramington")
                        ? "ramington"
                        : subLanguage.toLowerCase().includes("inscript")
                        ? "inscript"
                        : "";
                      exerciseContent = getLessonContent(lesson, languageKey, subLangKey) || "";
                      break;
                    }
                  }
                }
              } catch (error) {
                console.error('Failed to fetch learning data:', error);
                // Fallback to local data
                const localData = getLearningData();
                setLearningData(localData);
              }
            } else {
              // Use exercise's custom content
              const exerciseContentObj = exercise.content || {};
              if (language.toLowerCase() === "hindi") {
                if (subLanguage.toLowerCase().includes("ramington")) {
                  exerciseContent = exerciseContentObj.hindi_ramington || "";
                } else if (subLanguage.toLowerCase().includes("inscript")) {
                  exerciseContent = exerciseContentObj.hindi_inscript || "";
                } else {
                  exerciseContent = exerciseContentObj.hindi_ramington || "";
                }
              } else {
                exerciseContent = exerciseContentObj.english || "";
              }
            }

            // Remove all line breaks from uploaded content and join into continuous text
            if (exerciseContent && exerciseContent.trim()) {
              // Remove all line breaks and normalize whitespace
              const normalizedContent = exerciseContent
                .replace(/\r\n/g, ' ')
                .replace(/\r/g, ' ')
                .replace(/\n/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
              
              // Store as single continuous line - browser will wrap naturally based on container width
              setContent([normalizedContent]);
            } else {
              setContent([]);
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch exercise data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [exerciseId, language, subLanguage]);

  // Load user name from API and localStorage
  useEffect(() => {
    const fetchUserName = async () => {
      try {
        // First try to get from API
        const res = await fetch('/api/profile', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (data.user?.name) {
            setUserName(data.user.name);
          }
          if (data.user) {
            setUserProfileUrl(resolveUserProfileUrl(data.user));
          }
          if (data.user?.name || data.user) {
            return;
          }
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
      
      // Fallback to localStorage
      const userData = readExamUserDataFromStorage();
      if (userData) {
        if (userData.name) {
          setUserName(userData.name);
        }
        setUserProfileUrl(resolveUserProfileUrl(userData));
      }
    };
    
    fetchUserName();
  }, []);

  // Fetch backspace settings
  useEffect(() => {
    const fetchBackspaceSettings = async () => {
      try {
        const res = await fetch('/api/backspace-settings');
        if (res.ok) {
          const data = await res.json();
          setBackspaceSettings(data.settings || []);
          
          // Find setting for current duration
          const setting = data.settings?.find(s => s.duration === duration);
          if (setting) {
            setBackspaceLimit(setting.backspaceLimit);
          } else {
            setBackspaceLimit(null); // No limit if no setting found
          }
        }
      } catch (error) {
        console.error('Failed to fetch backspace settings:', error);
        setBackspaceLimit(null);
      }
    };
    
    fetchBackspaceSettings();
  }, [duration]);

  const wordsSource = content;

  const [typedText, setTypedText] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [wpm, setWPM] = useState(0);
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [fontSize, setFontSize] = useState(TYPING_FONT_DEFAULT);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(duration * 60); // Convert to seconds
  const [resultId, setResultId] = useState(null);
  const [accuracy, setAccuracy] = useState(100);
  const [showKeyboardWarning, setShowKeyboardWarning] = useState(false);
  
  // Detect if Hindi typing is required
  const isHindiTyping = language === "hindi";
  const passageContent = isHindiTyping
    ? wordsSource.map((line) => normalizeDevanagariOrder(line))
    : wordsSource;
  const words = passageContent.length > 0 && passageContent.join(" ").trim()
    ? passageContent.join(" ").trim().split(/\s+/).filter(w => w.length > 0)
    : [];
  
  // Determine Hindi layout from subLanguage
  const hindiLayout = subLanguage && (
    subLanguage.toLowerCase().includes('inscript') ? 'inscript' : 'remington'
  );
  
  // Initialize Hindi typing hook for automatic conversion
  const hindiTyping = useHindiTyping(hindiLayout || 'remington', isHindiTyping, effectiveBackspace === 'ON');
  
  // Function to detect if text contains English characters
  const containsEnglishChars = (text) => {
    if (!text) return false;
    return /[a-zA-Z]/.test(text);
  };
  
  // Function to detect if text contains Hindi characters
  const containsHindiChars = (text) => {
    if (!text) return false;
    return /[\u0900-\u097F]/.test(text);
  };
  const [userName, setUserName] = useState("User");
  const [userProfileUrl, setUserProfileUrl] = useState(DEFAULT_PROFILE_AVATAR);
  const [backspaceLimit, setBackspaceLimit] = useState(null); // null = unlimited
  const [backspaceSettings, setBackspaceSettings] = useState([]);
  const [isMobile, setIsMobile] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  const intervalRef = useRef(null);
  const wordRefs = useRef([]);
  const containerRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-focus textarea when content is loaded and ready
  useEffect(() => {
    if (!loading && content.length > 0 && textareaRef.current && !isPaused && !isCompleted) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [loading, content, isPaused, isCompleted]);

  // Detect mobile and landscape orientation
  useEffect(() => {
    const checkMobileAndOrientation = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      // Treat as mobile only on small screens or known mobile user agents
      const isMobileDevice =
        width < 768 ||
        navigator.userAgent.match(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i);

      setIsMobile(isMobileDevice);
      
      if (isMobileDevice) {
        // Multiple checks for landscape orientation
        const isLandscapeMode = 
          width > height || // Width greater than height
          (window.orientation !== undefined && (Math.abs(window.orientation) === 90 || Math.abs(window.orientation) === -90)) || // Orientation API
          (screen.orientation && screen.orientation.angle % 180 !== 0) || // Screen Orientation API
          (width / height > 1.2); // Aspect ratio check
        
        setIsLandscape(isLandscapeMode);
      } else {
        setIsLandscape(false);
      }
    };

    // Initial check
    checkMobileAndOrientation();
    
    // Listen for resize events (throttled for performance)
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(checkMobileAndOrientation, 100);
    };
    window.addEventListener('resize', handleResize);
    
    // Listen for orientation changes with multiple event types for better compatibility
    window.addEventListener('orientationchange', () => {
      setTimeout(checkMobileAndOrientation, 200);
    });
    
    // Screen orientation API (more reliable on modern devices)
    if (screen.orientation) {
      screen.orientation.addEventListener('change', () => {
        setTimeout(checkMobileAndOrientation, 200);
      });
    }
    
    // Also check on focus (handles device rotation while app is in background)
    window.addEventListener('focus', checkMobileAndOrientation);
    
    // Periodic check as fallback for devices that don't fire events properly (every 2 seconds)
    const intervalId = setInterval(() => {
      checkMobileAndOrientation();
    }, 2000);

    return () => {
      clearTimeout(resizeTimeout);
      clearInterval(intervalId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', checkMobileAndOrientation);
      window.removeEventListener('focus', checkMobileAndOrientation);
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', checkMobileAndOrientation);
      }
    };
  }, []);

  const typedWords = typedText.trim().split(/\s+/);
  // Hindi words that look identical can differ in Unicode; compare canonical forms.
  const isSameWord = (typed, expected) =>
    isHindiTyping
      ? typed !== undefined && expected !== undefined && hindiCompareKey(typed) === hindiCompareKey(expected)
      : typed === expected;
  const correctWords = typedWords.filter((word, i) => isSameWord(word, words[i]));
  const wrongWords = typedWords.filter((word, i) => !isSameWord(word, words[i]) && word);

  // Live counters: only judge a word once it is finished (space typed).
  // The word still being typed is neither correct nor wrong yet, so
  // Correct + Wrong always equals Total.
  const wordIsFinished = /\s$/.test(typedText);
  const finishedTypedWords = wordIsFinished ? typedWords : typedWords.slice(0, -1);
  const liveCorrectWords = finishedTypedWords.filter((word, i) => word && isSameWord(word, words[i]));
  const liveWrongWords = finishedTypedWords.filter((word, i) => word && !isSameWord(word, words[i]));
  
  // Calculate total typed words excluding the current word being typed
  // A word is complete if typedText ends with a space or newline, otherwise exclude the last word
  const trimmedText = typedText.trim();
  const totalTypedWords = trimmedText === '' 
    ? 0 
    : typedText.endsWith(' ') || typedText.endsWith('\n') || typedText.endsWith('\t')
      ? typedWords.filter(w => w.length > 0).length
      : Math.max(0, typedWords.filter(w => w.length > 0).length - 1);

  const saveTypingResult = React.useCallback(async (endTime, startTime, grossWpm, accuracy) => {
    try {
      const timeTaken = Math.round((endTime - startTime) / 1000);
      const timeInMinutes = timeTaken / 60 || 1;
      const wordsTyped = typedWords.length;
      const correct = correctWords.length;
      const wrong = wrongWords.length;
      const netSpeed = Math.round((correct / timeInMinutes) || 0);

      // Learning word mode: save progress, put result in sessionStorage, redirect to result page (like skill-test)
      if (isLearningWordMode && lessonId) {
        setNetSpeedLearning(netSpeed);
        setLessonPassed(netSpeed >= MIN_NET_SPEED_LEARNING);
        try {
          const raw = typeof window !== "undefined" ? localStorage.getItem("learningWordProgress") : null;
          const list = raw ? JSON.parse(raw) : [];
          const without = list.filter((p) => p.lessonId !== lessonId);
          without.push({ lessonId, netSpeed });
          localStorage.setItem("learningWordProgress", JSON.stringify(without));
        } catch (e) {
          console.error("Save learning progress failed", e);
        }
        // Build errors for result page
        const errorStrings = [];
        for (let i = 0; i < Math.min(typedWords.length, words.length); i++) {
          if (!isSameWord(typedWords[i], words[i])) {
            errorStrings.push(`${typedWords[i]} [${words[i]}]`);
          }
        }
        const finalResult = netSpeed >= MIN_NET_SPEED_LEARNING ? "PASS" : "FAIL";
        let remarks = "Fair";
        if (netSpeed >= 50) remarks = "Excellent";
        else if (netSpeed >= 40) remarks = "Very Good";
        else if (netSpeed >= 30) remarks = "Good";
        else if (netSpeed >= 20) remarks = "Fair";
        else remarks = "Poor";
        const userDataStr = typeof window !== "undefined" ? localStorage.getItem("examUserData") : null;
        const userData = userDataStr ? JSON.parse(userDataStr) : {};
        const resultForPage = {
          userName: userName && userName !== "User" ? userName : (userData.name || "User"),
          lessonTitle: lessonTitle || "Word Lesson",
          sectionName: sectionName || "",
          language: language === "hindi" ? "Hindi" : "English",
          subLanguage: subLanguage || "",
          resultDate: formatResultDateDDMM(null),
          timeTaken,
          grossSpeed: grossWpm,
          netSpeed,
          totalWords: wordsTyped,
          correctWords: correct,
          wrongWords: wrong,
          accuracy,
          backspaceCount,
          errors: errorStrings,
          finalResult,
          remarks,
        };
        if (typeof window !== "undefined") {
          sessionStorage.setItem("learningWordResult", JSON.stringify(resultForPage));
          window.location.replace("/result/ccc?source=learning-word");
        }
        return;
      }
      
      // Calculate errors in format "THGe [The]"
      const errorStrings = [];
      for (let i = 0; i < Math.min(typedWords.length, words.length); i++) {
        if (!isSameWord(typedWords[i], words[i])) {
          errorStrings.push(`${typedWords[i]} [${words[i]}]`);
        }
      }
      
      // Determine final result (PASS if net speed >= 30 WPM)
      const finalResult = netSpeed >= 30 ? "PASS" : "FAIL";
      
      // Determine remarks
      let remarks = "Fair";
      if (netSpeed >= 50) remarks = "Excellent";
      else if (netSpeed >= 40) remarks = "Very Good";
      else if (netSpeed >= 30) remarks = "Good";
      else if (netSpeed >= 20) remarks = "Fair";
      else remarks = "Poor";
      
      // Get user data - use actual userName from state (fetched from API)
      const userDataStr = localStorage.getItem('examUserData');
      const userData = userDataStr ? JSON.parse(userDataStr) : {};
      
      // Get exercise info
      const exerciseName = learningData?.exercises?.find(e => e.id === exerciseId)?.name || "Typing Exercise";
      
      // Use actual userName from state (which should be fetched from API), fallback to localStorage, then "User"
      const finalUserName = userName && userName !== "User" ? userName : (userData.name || "User");
      
      const resultData = {
        userId: userData.mobile || 'anonymous',
        userName: finalUserName,
        userMobile: userData.mobile,
        userCity: userData.city,
        exerciseId: exerciseId || "",
        exerciseName: exerciseName,
        language: language === "hindi" ? "Hindi" : "English",
        subLanguage: subLanguage || "",
        duration: duration,
        backspaceEnabled: backspace === "ON",
        grossSpeed: grossWpm,
        netSpeed: netSpeed,
        totalWords: wordsTyped,
        correctWords: correct,
        wrongWords: wrong,
        accuracy: accuracy,
        timeTaken: timeTaken,
        backspaceCount: backspaceCount,
        errors: errorStrings,
        finalResult: finalResult,
        remarks: remarks
      };
      
      const res = await fetch('/api/typing-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resultData)
      });
      
      if (res.ok) {
        const data = await res.json();
        setResultId(data.result._id);
        localStorage.setItem('lastTypingResultId', data.result._id);
        // Redirect directly to result page
        window.location.replace(`/result/ccc?source=skill&resultId=${data.result._id}`);
      } else {
        console.error('Failed to save typing result');
      }
    } catch (error) {
      console.error('Error saving typing result:', error);
    }
  }, [typedWords, correctWords, wrongWords, words, learningData, exerciseId, language, subLanguage, duration, backspace, backspaceCount, isLearningWordMode, lessonId, lessonTitle, userName]);

  const handleCompletion = React.useCallback(() => {
    if (isCompleted) return;
    
    setIsCompleted(true);
    setIsPaused(true);
    const endTimeNow = Date.now();
    setEndTime(endTimeNow);
    
    // Calculate final stats
    const timeInMinutes = elapsedTime / 60 || 1;
    const finalWPM = Math.floor((correctWords.length / timeInMinutes));
    const totalTyped = typedWords.length;
    const correct = correctWords.length;
    const finalAccuracy = totalTyped > 0 ? Math.round((correct / totalTyped) * 100) : 100;
    
    setWPM(finalWPM);
    setAccuracy(finalAccuracy);
    
    // Save result
    saveTypingResult(endTimeNow, startTime, finalWPM, finalAccuracy);
  }, [isCompleted, elapsedTime, correctWords.length, typedWords.length, startTime, saveTypingResult]);

  // Close in skill/learning: finish session and open result page
  const handleCloseToResult = React.useCallback(() => {
    if (isCompleted) {
      if (isLearningWordMode) {
        window.location.replace("/result/ccc?source=learning-word");
        return;
      }
      const storedId = localStorage.getItem("lastTypingResultId");
      if (storedId) {
        window.location.replace(`/result/ccc?source=skill&resultId=${storedId}`);
      } else {
        window.location.replace("/result/ccc?source=skill");
      }
      return;
    }
    handleCompletion();
  }, [isCompleted, isLearningWordMode, handleCompletion]);

  // Timer effect - count up elapsed time and count down remaining time
  useEffect(() => {
    if (isPaused || !startTime || isCompleted) return;
    
    intervalRef.current = setInterval(() => {
      setElapsedTime((prev) => {
        const newTime = prev + 1;
        setTimeRemaining((prevRemaining) => {
          const newRemaining = (duration * 60) - newTime;
          // Don't auto-complete when time runs out, just stop at 0
          return newRemaining <= 0 ? 0 : newRemaining;
        });
        return newTime;
      });
    }, 1000);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPaused, startTime, isCompleted, duration]);

  useEffect(() => {
    if (elapsedTime === 0 || isPaused || isCompleted) return;
    const timeInMinutes = elapsedTime / 60;
    if (timeInMinutes > 0) {
      // Use gross WPM (total typed words / time) for the live meter so the needle moves as user types
      const grossWpm = Math.floor((typedWords.length / timeInMinutes));
      setWPM(grossWpm);
      // Calculate accuracy
      const totalTyped = liveCorrectWords.length + liveWrongWords.length;
      const correct = liveCorrectWords.length;
      const accuracyCalc = totalTyped > 0 ? Math.round((correct / totalTyped) * 100) : 100;
      setAccuracy(accuracyCalc);
    }
  }, [elapsedTime, liveCorrectWords.length, liveWrongWords.length, isPaused, isCompleted, typedWords.length]);

  // Time up: stop typing and auto-submit the test.
  useEffect(() => {
    if (startTime && !isCompleted && timeRemaining <= 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      handleCompletion();
    }
  }, [timeRemaining, startTime, isCompleted, handleCompletion]);

  // The caret always stays at the end of the typed text — user can only
  // correct with Backspace, never click/arrow into the middle.
  const lockCaretToEnd = (e) => {
    const el = e.currentTarget || e.target;
    if (!el || typeof el.setSelectionRange !== "function") return;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) {
      el.setSelectionRange(end, end);
    }
  };

  const BLOCKED_NAV_KEYS = [
    "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
    "Home", "End", "PageUp", "PageDown", "Delete",
  ];

  const handleKeyDown = (e) => {
    if (BLOCKED_NAV_KEYS.includes(e.key) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a")) {
      e.preventDefault();
      return;
    }
    lockCaretToEnd(e);
    // Ctrl+Backspace would delete a whole word at once — only single Backspace allowed.
    if (e.key === "Backspace" && (e.ctrlKey || e.altKey || e.metaKey)) {
      e.preventDefault();
      return;
    }

    // Handle Hindi typing conversion first
    if (isHindiTyping && hindiTyping.isEnabled) {
      const handled = hindiTyping.handleKeyDown(e, typedText, setTypedText);
      if (handled) {
        // Hindi conversion handled the event and updated state
        // The onChange will fire but will have the correct value
        return;
      }
    }
  };

  const handleChange = (e) => {
    if (isPaused || isCompleted) return;
    
    let newValue = e.target.value;

    // Hindi: mobile fallback - convert roman input when keydown didn't fire (e.g. Unidentified key)
    if (isHindiTyping && hindiTyping.isEnabled && hindiTyping.handleInputChange) {
      const converted = hindiTyping.handleInputChange(newValue, typedText);
      if (converted !== null) {
        const val = typeof converted === 'object' && 'value' in converted ? converted.value : converted;
        const cursor = typeof converted === 'object' && 'cursor' in converted ? converted.cursor : val.length;
        newValue = val;
        e.target.value = val;
        e.target.setSelectionRange(cursor, cursor);
      }
    }

    // Handle backspace
    if (typedText.length > newValue.length) {
      if (effectiveBackspace === "OFF") {
        // Prevent backspace if disabled (skill test OFF or learning mode)
        e.target.value = typedText;
        return;
      }
      
      // Check backspace limit if enabled
      if (backspaceLimit !== null && backspaceCount >= backspaceLimit) {
        // Backspace limit reached
        e.target.value = typedText;
        alert(`Backspace limit reached! Maximum ${backspaceLimit} backspaces allowed for ${duration} minute test.`);
        return;
      }
      
      setBackspaceCount((prev) => prev + 1);
      // Clear Hindi buffer on backspace
      if (isHindiTyping) {
        hindiTyping.clearBuffer();
      }
    }
    
    // No keyboard warning needed - automatic conversion handles everything
    // When Hindi is selected, English input is automatically converted to Hindi
    
    if (!startTime) {
      setStartTime(Date.now());
    }
    setTypedText(newValue);

    // Keep typed text visible inside the compact landscape input
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (ta) ta.scrollTop = ta.scrollHeight;
    });

    // Calculate which word should be highlighted/scrolled to
    // If text ends with space, the next word (not yet typed) should be highlighted
    // Otherwise, the current word being typed should be highlighted
    // If text is empty, scroll to first word (index 0)
    const wordsArray = newValue.trim().split(/\s+/).filter(w => w.length > 0);
    const currentWordIndex = newValue.trim() === ''
      ? 0  // First word when starting
      : newValue.endsWith(' ') || newValue.endsWith('\n') || newValue.endsWith('\t')
        ? wordsArray.length  // Next word to type (not yet in wordsArray)
        : wordsArray.length > 0 ? wordsArray.length - 1 : 0; // Current word being typed
    
    // Scroll current word inside the passage box only — never the page (stops portrait jump)
    setTimeout(() => {
      const wordEl = wordRefs.current[currentWordIndex];
      const container = containerRef.current;
      if (!wordEl || !container) return;

      const cRect = container.getBoundingClientRect();
      const wRect = wordEl.getBoundingClientRect();
      const delta =
        wRect.top - cRect.top - cRect.height / 2 + wRect.height / 2;
      if (Math.abs(delta) < 2) return;
      container.scrollTop += delta;

      // Keep window pinned so mobile keyboard / focus cannot bounce the page
      if (typeof window !== "undefined") {
        window.scrollTo(0, 0);
      }
    }, 0);
  };


  const handleReset = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setTypedText("");
    setStartTime(null);
    setEndTime(null);
    setWPM(0);
    setBackspaceCount(0);
    setElapsedTime(0);
    setTimeRemaining(duration * 60);
    setIsPaused(false);
    setIsCompleted(false);
    setResultId(null);
    setAccuracy(100);
    // Re-focus textarea after reset
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
  };

  const togglePause = () => {
    setIsPaused((prev) => {
      const newPaused = !prev;
      // Focus textarea when resuming
      if (!newPaused && !isCompleted) {
        setTimeout(() => {
          textareaRef.current?.focus();
        }, 100);
      }
      return newPaused;
    });
  };

  const formatClock = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const formatMinutes = (seconds) => {
    return Math.floor(seconds / 60).toString().padStart(2, "0");
  };

  const formatSeconds = (seconds) => {
    return (seconds % 60).toString().padStart(2, "0");
  };

  const renderColoredWords = (isLandscapeMode = false) => {
    let pointer = 0;
    const wordFontSize = isLandscapeMode
      ? fontSize + TYPING_FONT_LANDSCAPE_BONUS
      : fontSize;
    const wordFontStyle = { fontSize: `${wordFontSize}px` };
    const lineHeight = isHindiTyping ? 1.7 : (isLandscapeMode ? 1.2 : 1.5);
    return passageContent.map((line, lineIndex) => {
      const lineWords = line.trim().split(/\s+/);
      return (
        <p
          key={lineIndex}
          className="mb-0 break-words w-full select-none"
          style={
            isLandscapeMode
              ? {
                  ...wordFontStyle,
                  height: "auto",
                  minHeight: "auto",
                  marginTop: lineIndex === 0 ? 0 : undefined,
                  marginBottom: lineIndex === 0 ? 0 : "0.2vh",
                  lineHeight,
                  width: "100%",
                  maxWidth: "100%",
                }
              : {
                  ...wordFontStyle,
                  marginTop: lineIndex === 0 ? 0 : undefined,
                  marginBottom: 0,
                  lineHeight,
                  width: "100%",
                  maxWidth: "100%",
                }
          }
        >
          {lineWords.map((word, i) => {
            const index = pointer++;
            let className = "";
            // Determine which word should be highlighted (current word being typed)
            // If typedText ends with space, highlight the next word (index = typedWords.length)
            // Otherwise, highlight the current word (index = typedWords.length - 1)
            // If text is empty, highlight the first word (index 0)
            const highlightedIndex = typedText.trim() === ''
              ? 0  // First word when starting
              : typedText.endsWith(' ') || typedText.endsWith('\n') || typedText.endsWith('\t')
                ? typedWords.length  // Next word to type
                : typedWords.length > 0 ? typedWords.length - 1 : 0; // Current word being typed
            
            if (index < highlightedIndex) {
              // Already typed words
              className = isSameWord(typedWords[index], word) ? "text-green-600" : "text-red-600";
            } else if (index === highlightedIndex) {
              // Current word being typed (highlighted) - blue on all devices; explicit on mobile so it never shows red
              className = "bg-blue-500 text-white current-word-to-type";
            } else {
              // Future words
              className = "text-gray-500";
            }
            return (
              <span
                key={i}
                ref={(el) => (wordRefs.current[index] = el)}
                className={`${className} mr-1 inline-block`}
                style={wordFontStyle}
              >
                {word}
              </span>
            );
          })}
        </p>
      );
    });
  };

  const increaseFont = () =>
    setFontSize((prev) => Math.min(prev + TYPING_FONT_STEP, TYPING_FONT_MAX));
  const decreaseFont = () =>
    setFontSize((prev) => Math.max(prev - TYPING_FONT_STEP, TYPING_FONT_MIN));

  const handleDownloadPDF = () => {
    if (!resultId) {
      // If no resultId, redirect to result page
      const storedId = localStorage.getItem('lastTypingResultId');
      if (storedId) {
        window.location.replace(`/result/ccc?source=skill&resultId=${storedId}`);
      }
      return;
    }
    window.location.replace(`/result/ccc?source=skill&resultId=${resultId}`);
  };

  // Common props for all views
  const commonProps = {
    content: passageContent,
    loading,
    typedText,
    handleChange,
    handleKeyDown,
    lockCaretToEnd,
    isPaused,
    isCompleted,
    renderColoredWords,
    fontSize,
    handleReset,
    togglePause,
    handleCompletion,
    startTime,
    wpm,
    accuracy,
    elapsedTime,
    correctWords: liveCorrectWords,
    handleDownloadPDF,
    formatClock,
    timeRemaining,
    words,
    wrongWords: liveWrongWords,
    typedWords,
    totalTypedWords,
    backspaceCount,
    wordRefs,
    containerRef,
    userName,
    userProfileUrl,
    backspaceLimit,
    increaseFont,
    isHindiTyping,
    showKeyboardWarning,
    setShowKeyboardWarning,
    subLanguage,
    hindiLayout,
    decreaseFont,
    textareaRef,
    closeHref: isLearningWordMode ? "/learning" : "/skill_test",
    onClose: handleCloseToResult,
    isLearningWordMode,
    lessonTitle,
    lessonPassed,
    netSpeedLearning,
    hindiTyping,
    setTypedText
  };

  return (
    <>
      <style jsx global>{`
        .typing-background-container--landscape {
          box-shadow: none !important;
        }
        .typing-passage-font {
          padding-top: 0 !important;
        }
        .typing-passage-font p:first-child {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        @media (min-width: 768px) {
          html:has(.typing-desktop-card),
          body:has(.typing-desktop-card),
          #main-content:has(.typing-desktop-card) {
            background-color: #ffffff !important;
            background-image: none !important;
          }
        }
        @media (min-width: 1024px) {
          .typing-desktop-card {
            overflow-x: hidden;
          }
          .typing-desktop-card .portrait-typing-main {
            max-width: 100%;
            overflow: hidden;
          }
          .desktop-scale-90 {
            transform: scale(${DESKTOP_UI_SCALE});
            transform-origin: center center;
            width: 100%;
            max-width: 100%;
            margin-left: auto;
            margin-right: auto;
          }
          .desktop-scale-90 .flex.lg\\:flex-row {
            max-width: 100%;
            justify-content: center;
          }
          .desktop-scale-90 .flex.lg\\:flex-row > div:first-child {
            width: 78% !important;
            max-width: 78% !important;
            flex: 1 1 auto;
            min-width: 0;
          }
          .desktop-scale-90 .desktop-typing-sidebar {
            width: 20% !important;
            max-width: 220px;
            flex-shrink: 0;
          }
          .desktop-scale-90 .flex.lg\\:flex-row > div:first-child > .bg-white {
            margin-left: 0.75rem !important;
            margin-right: 0.75rem !important;
          }
          .desktop-scale-90 .desktop-typing-sidebar .md\\:mr-10 {
            margin-right: 0 !important;
          }
        }
        @media (max-width: 767px) and (orientation: portrait) {
          html, body {
            overflow: hidden !important;
            overscroll-behavior: none !important;
            min-height: 100vh !important;
            width: 100% !important;
            height: 100dvh !important;
            position: fixed !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
          }
          .typing-background-container {
            min-height: 100dvh !important;
            max-height: 100dvh !important;
            height: 100dvh !important;
            overflow: hidden !important;
            overscroll-behavior: none !important;
            position: relative !important;
            width: 100% !important;
            padding-top: 0.75rem !important;
            padding-bottom: 0 !important;
          }
          .portrait-typing-main {
            margin-top: 0 !important;
            overflow: hidden !important;
            height: 100dvh !important;
            overscroll-behavior: none !important;
          }
          .portrait-top-panel {
            overflow: hidden !important;
          }
          .portrait-close-btn {
            top: 3.5rem !important;
          }
          .portrait-bottom-panel {
            top: 13.25rem;
            bottom: 0.75rem;
            overflow: hidden !important;
            display: flex;
            flex-direction: column;
          }
          .portrait-bottom-inner {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
          }
          .portrait-white-box {
            flex: 1;
            min-height: 0;
            max-height: calc(100dvh - 19rem);
          }
          .portrait-typing-content {
            flex: 1;
            min-height: 0;
          }
          .portrait-passage-scroll::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
          .portrait-passage-scroll {
            flex: 1 1 40%;
            min-height: 5rem;
            max-height: none !important;
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
            overscroll-behavior: contain !important;
            overflow-anchor: none !important;
          }
          .portrait-typing-input {
            flex: 1 1 55% !important;
            min-height: 8.5rem !important;
            max-height: none !important;
            height: auto !important;
            overflow-y: auto !important;
            overflow-anchor: none !important;
            line-height: 1.4 !important;
            box-sizing: border-box !important;
          }
          .w-full.text-white::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
          .w-full.text-white {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
          }
          .overflow-y-auto::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
          .overflow-y-auto {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
          }
        }
        @media (max-width: 375px) and (orientation: portrait),
               (max-width: 360px) and (orientation: portrait),
               (max-height: 667px) and (max-width: 375px) and (orientation: portrait),
               (max-height: 740px) and (max-width: 360px) and (orientation: portrait),
               (max-height: 800px) and (max-width: 400px) and (orientation: portrait) {
          .typing-background-container {
            overflow: hidden !important;
            height: 100dvh !important;
            max-height: 100dvh !important;
            position: relative !important;
            padding: 0.75rem 2vw 0 !important;
          }
          .portrait-bottom-panel {
            top: 12.75rem;
          }
          .portrait-white-box {
            max-height: calc(100dvh - 18rem);
          }
          .portrait-passage-scroll {
            min-height: 5rem;
          }
          .portrait-typing-input {
            min-height: 7.5rem !important;
          }
          .max-w-7xl.mx-auto {
            overflow: hidden !important;
            max-height: 100dvh !important;
            height: 100dvh !important;
          }
        }
        @media (max-width: 1024px) and (orientation: landscape),
               (max-width: 767px) and (orientation: landscape),
               (max-height: 600px) and (orientation: landscape),
               (max-height: 500px) and (min-aspect-ratio: 1/1) {
          html, body {
            height: 100vh !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            position: fixed !important;
          }
          .typing-background-container {
            border-radius: 0 !important;
            width: 100% !important;
            height: 100vh !important;
            margin: 0 !important;
            padding: 0 !important;
            max-width: 100% !important;
            min-height: 100vh !important;
          }
          .landscape-close-link {
            position: fixed !important;
            z-index: 9999 !important;
            display: block !important;
            visibility: visible !important;
          }
          .landscape-right-bright-bg {
            z-index: 1 !important;
          }
          .landscape-speedometer-outer {
            transform: translateX(-0.10rem);
          }
          .portrait-typing-main.landscape-mobile-container {
            max-width: none !important;
            width: 100% !important;
            position: relative !important;
            background: transparent !important;
            display: flex !important;
            flex-direction: column !important;
            height: 100vh !important;
            height: 100dvh !important;
            overflow: hidden !important;
          }
          .landscape-main-row,
          .landscape-left-col,
          .landscape-center-col,
          .landscape-stats-row,
          .landscape-mobile-view {
            background: transparent !important;
            background-color: transparent !important;
            background-image: none !important;
            box-shadow: none !important;
            backdrop-filter: none !important;
          }
          .landscape-mobile-sidebar {
            width: 12vw !important;
            min-width: 64px !important;
            max-width: 80px !important;
            flex-shrink: 0 !important;
            align-self: stretch !important;
            min-height: 100% !important;
            position: relative !important;
            overflow: hidden !important;
            height: 100% !important;
            padding: 0.5vh 0.5vw !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          .landscape-mobile-view {
            flex: 1 !important;
            min-height: 0 !important;
            width: 100% !important;
            height: 100% !important;
            position: relative !important;
            z-index: 1 !important;
          }
          .landscape-main-row {
            flex: 1 !important;
            min-height: 0 !important;
            overflow: hidden !important;
          }
          .landscape-left-col {
            padding-left: 0.55rem !important;
            margin-left: 0.35rem !important;
            transform: translateX(0.35rem);
          }
          .landscape-center-col.landscape-mobile-typing-area {
            flex: 1 !important;
            min-width: 0 !important;
            min-height: 0 !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
            background: transparent !important;
            background-color: transparent !important;
            background-image: none !important;
          }
          .landscape-typing-white-box {
            flex: 1 1 auto !important;
            min-height: 0 !important;
            height: 100% !important;
            max-height: calc(100% - 2.4rem) !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .landscape-typing-split {
            flex: 1 1 auto !important;
            min-height: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
          }
          .landscape-typing-input-field {
            scroll-margin-bottom: 0 !important;
          }
          /* Passage uses top ~55%; only scrolls if text is taller than its area */
          .landscape-mobile-typing-area .landscape-typing-passage {
            flex: 1 1 55% !important;
            min-height: 0 !important;
            max-height: none !important;
            width: 100% !important;
            overflow-y: auto !important;
            overflow-x: hidden !important;
          }
          /* Type box fills remaining white space (~45%) — no empty gap, scroll only when needed */
          .landscape-mobile-typing-area textarea.landscape-typing-input-field {
            flex: 1 1 45% !important;
            min-height: 4rem !important;
            max-height: none !important;
            height: auto !important;
            width: 100% !important;
            overflow-y: auto !important;
            line-height: 1.35 !important;
            box-sizing: border-box !important;
          }
          .landscape-font-label {
            margin-top: 0.85rem !important;
          }
          .landscape-font-controls {
            margin-top: 0.35rem !important;
          }
          .landscape-font-btn {
            max-width: 4.5rem !important;
          }
          .landscape-mobile-typing-area .landscape-typing-passage p {
            height: auto !important;
            min-height: auto !important;
            margin-bottom: 0.3vh !important;
          }
          .landscape-mobile-typing-area .landscape-typing-passage p:first-child {
            margin-top: 0 !important;
            padding-top: 0 !important;
            min-height: auto !important;
          }
          .landscape-mobile-typing-area .bg-green-50 {
            padding: 1.5vh 1.5vw !important;
            margin-bottom: 1vh !important;
          }
          .landscape-mobile-typing-area .bg-green-50 h2 {
            font-size: clamp(12px, 2.5vw, 18px) !important;
            margin-bottom: 1vh !important;
          }
          .landscape-mobile-typing-area .bg-green-50 .grid {
            gap: 1vw !important;
            margin-bottom: 1vh !important;
          }
          .landscape-mobile-typing-area .bg-green-50 .text-2xl {
            font-size: clamp(14px, 3vw, 20px) !important;
          }
          .landscape-mobile-typing-area .bg-green-50 .text-sm {
            font-size: clamp(9px, 1.8vw, 12px) !important;
          }
          .landscape-mobile-typing-area .bg-green-50 button {
            padding: 1vh 2.5vw !important;
            font-size: clamp(10px, 2vw, 14px) !important;
            min-height: 4.5vh !important;
          }
          .landscape-mobile-typing-area .animate-spin {
            width: 4vw !important;
            height: 4vw !important;
            min-width: 30px !important;
            min-height: 30px !important;
          }
          .landscape-mobile-typing-area,
          .landscape-mobile-sidebar {
            font-size: clamp(10px, 2vw, 14px) !important;
          }
          .landscape-mobile-typing-area::-webkit-scrollbar,
          .landscape-mobile-sidebar::-webkit-scrollbar {
            width: 0.5vw !important;
          }
          .landscape-mobile-typing-area::-webkit-scrollbar-thumb,
          .landscape-mobile-sidebar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.3) !important;
            border-radius: 0.25vw !important;
          }
        }
      `}</style>

      {!isMobile ? (
        <div
          className={`min-h-screen typing-background-container typing-desktop-card relative ${TYPING_PAGE_BG} md:mt-0 md:px-14 md:py-12 md:mx-8 md:my-8 md:rounded-[100px]`}
        >
          <div className="absolute right-2 top-15 md:right-8 md:top-8 z-[9999]">
            <TypingCloseButton onClick={handleCloseToResult} />
          </div>
          <div className="max-w-7xl mx-auto portrait-typing-main mt-6 md:mt-15">
            <div className="desktop-scale-90">
              <DesktopView {...commonProps} />
            </div>
          </div>
        </div>
      ) : (
    <div
      className={`min-h-screen typing-background-container relative ${
        isLandscape ? TYPING_LANDSCAPE_BG : TYPING_PAGE_BG
      }${
        isLandscape ? " typing-background-container--landscape" : ""
      }${
        isLandscape
          ? ""
          : " mt-30 px-4 py-6 rounded-[0px]"
      }`}
    >
      {!isLandscape && (
        <div className="portrait-close-btn absolute right-2 top-10 md:right-8 md:top-8 z-[9999]">
          <TypingCloseButton onClick={handleCloseToResult} />
        </div>
      )}
      <div className={`max-w-7xl mx-auto portrait-typing-main ${isLandscape ? "landscape-mobile-container mt-0 w-full max-w-none" : "mt-6 md:mt-15"}`}>
        {isLandscape ? (
          <LandscapeView {...commonProps} />
        ) : (
          <PortraitView {...commonProps} />
        )}
      </div>
    </div>
      )}
    </>
  );
}

export default function TypingTutor() {
  return (
    <Suspense fallback={
      <div className={`min-h-screen ${TYPING_PAGE_BG} mt-30 md:mt-0 px-4 py-6 md:px-14 md:py-12 md:mx-8 md:my-8 rounded-[0px] md:rounded-[100px] flex items-center justify-center`}>
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <TypingTutorForm />
    </Suspense>
  );
}