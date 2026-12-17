"use client";

import React from "react";

/** Text colour for a typing metric value, based on its label. */
export function metricValueClass(label) {
  const l = String(label || "").toLowerCase();
  if (l.startsWith("correct word")) return "text-green-600";
  if (l.startsWith("wrong word")) return "text-red-600";
  return "";
}

/** PASS → green, FAIL → red. */
export function finalResultClass(note) {
  return /^\s*pass/i.test(String(note || "")) ? "text-green-600" : "text-red-600";
}

/**
 * Error list "typed [correct], ..." — typed (wrong) word in red,
 * the correct word in brackets in green.
 */
export function ColoredErrorList({ errors, limit = 20 }) {
  return (
    <p className="break-words">
      {errors.slice(0, limit).map((err, i) => {
        const m = String(err).match(/^(.*?)\s*\[(.*)\]\s*$/);
        return (
          <React.Fragment key={i}>
            {i > 0 && ", "}
            {m ? (
              <>
                <span className="text-red-600">{m[1]}</span>{" "}
                <span className="text-green-600">[{m[2]}]</span>
              </>
            ) : (
              <span className="text-red-600">{err}</span>
            )}
          </React.Fragment>
        );
      })}
    </p>
  );
}
