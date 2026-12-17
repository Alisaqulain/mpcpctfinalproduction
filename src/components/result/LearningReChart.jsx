"use client";

import React, { useMemo } from "react";

// Bar height (as % of chart height) mapped onto the three zones:
// OK = bottom third, Difficult = middle third, Problematic = top third.
function zoneHeight(value, maxDifficulty) {
  if (value <= 0) return 14;
  if (value < 3) return value === 1 ? 45 : 58;
  const span = Math.max(maxDifficulty - 3, 1);
  return 72 + Math.min((value - 3) / span, 1) * 24;
}

export default function LearningReChart({ resultData }) {
  const { difficultKeysData, maxDifficulty } = useMemo(() => {
    const defaultData = [
      { key: "A", value: 30 },
      { key: "B", value: 28 },
    ];
    let keys = defaultData;
    if (resultData?.difficultKeys && Array.isArray(resultData.difficultKeys)) {
      keys = resultData.difficultKeys;
    }
    const difficulties = keys.map((d) =>
      d.difficulty !== undefined ? d.difficulty : d.value !== undefined ? d.value : 0
    );
    const maxDiff = difficulties.length > 0 ? Math.max(...difficulties, 1) : 100;
    return { difficultKeysData: keys, maxDifficulty: maxDiff };
  }, [resultData]);

  const items = difficultKeysData.map((item) => ({
    value:
      item.difficulty !== undefined ? item.difficulty : item.value !== undefined ? item.value : 0,
    keyName: item.key || item.name || "?",
    frequency: item.frequency || 1,
  }));

  const barWidth =
    items.length > 15 ? "w-3 sm:w-4" : items.length > 10 ? "w-4 sm:w-5" : "w-4 sm:w-6";
  const gridStyle = {
    gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))`,
  };
  // Leave room on the right for the zone labels so bars never overlap them.
  const sidePadding = "pl-1 sm:pl-4 pr-16 sm:pr-24";

  return (
    <div className="bg-white p-2 sm:p-4 w-full max-w-full text-[9px] sm:text-sm mb-1 sm:mb-3">
      <div className="flex justify-between items-center mb-1 sm:mb-2">
        <h2 className="font-bold">Difficult Keys in this Exercise</h2>
        <p className="text-[8px] sm:text-xs text-gray-600">Wrong presses on each key</p>
      </div>
      {items.length > 0 ? (
        <>
          <div className="border border-black">
            <div className="relative h-[90px] sm:h-[125px]">
              <div className="absolute top-0 left-0 w-full h-1/3 border-b border-green-300 flex items-center justify-end pr-2 text-xs text-gray-600 pointer-events-none">
                Problematic
              </div>
              <div className="absolute top-1/3 left-0 w-full h-1/3 border-b border-green-300 flex items-center justify-end pr-2 text-xs text-gray-600 pointer-events-none">
                Difficult
              </div>
              <div className="absolute top-2/3 left-0 w-full h-1/3 flex items-center justify-end pr-2 text-xs text-gray-600 pointer-events-none">
                OK
              </div>
              <div className={`absolute inset-0 grid items-end ${sidePadding}`} style={gridStyle}>
                {items.map(({ value, keyName, frequency }, index) => {
                  let barColor = "bg-green-400";
                  if (value >= 3) barColor = "bg-red-500";
                  else if (value >= 1) barColor = "bg-yellow-500";
                  return (
                    <div
                      key={`${keyName}-${index}`}
                      className="flex h-full items-end justify-center"
                      title={`${keyName}: ${value} error(s) (appeared ${frequency} time(s))`}
                    >
                      <div
                        className={`${barColor} ${barWidth} rounded-t transition-all`}
                        style={{ height: `${zoneHeight(value, maxDifficulty)}%` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className={`grid pt-0.5 ${sidePadding}`} style={gridStyle}>
            {items.map(({ value, keyName }, index) => (
              <div key={`${keyName}-label-${index}`} className="flex flex-col items-center">
                <span className="text-[10px] sm:text-xs md:text-sm whitespace-nowrap font-semibold">
                  {keyName}
                </span>
                <span
                  className={`font-bold whitespace-nowrap ${value > 0 ? "text-red-600 text-[10px] sm:text-xs" : "text-[8px] sm:text-[10px] text-gray-500"}`}
                >
                  {value > 0 ? `${value} times` : "0"}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="border border-black text-center text-gray-500 w-full py-4">
          <p>No keys data available.</p>
        </div>
      )}
    </div>
  );
}
