"use client";

import React, { useEffect, useRef } from "react";
import { ScrollText } from "lucide-react";
import type { AlgorithmEvent } from "@/engine/types";
import { getEventTypeBadge } from "@/utils/format";

interface EventLogPanelProps {
  events: AlgorithmEvent[];
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
  maxHeightClass?: string;
}

export function EventLogPanel({
  events,
  currentStepIndex,
  onSelectStep,
  maxHeightClass = "max-h-[210px]",
}: EventLogPanelProps) {
  const activeRowRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRowRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [currentStepIndex]);

  return (
    <div className="overflow-hidden rounded-xl border border-[#293B51] bg-[#172438]">
      <div className="flex items-center justify-between border-b border-[#293B51] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-[#19C6D8]" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
            Journal pédagogique d&apos;exécution
          </h3>
        </div>
        <span className="font-mono-num text-[11px] text-[#94A6BC]">
          {events.length} événement(s)
        </span>
      </div>

      {events.length === 0 ? (
        <div className="p-5 text-center text-xs text-[#94A6BC]">
          Aucune trace pour le moment. Lancez l&apos;algorithme pour générer la séquence déterministe d&apos;événements.
        </div>
      ) : (
        <div className={`divide-y divide-[#293B51]/50 overflow-y-auto ${maxHeightClass}`}>
          {events.map((evt, idx) => {
            const badge = getEventTypeBadge(evt.type);
            const isCurrent = idx === currentStepIndex;
            const isFuture = idx > currentStepIndex;

            return (
              <button
                key={evt.id}
                ref={isCurrent ? activeRowRef : undefined}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`flex w-full items-start gap-3 px-4 py-2 text-left text-xs transition ${
                  isCurrent
                    ? "bg-[#19C6D8]/12 text-[#EDF3FA]"
                    : isFuture
                      ? "text-[#94A6BC]/60 hover:bg-[#111C2E]"
                      : "text-[#EDF3FA]/90 hover:bg-[#111C2E]"
                }`}
              >
                <span className="mt-0.5 w-8 shrink-0 font-mono-num text-[11px] text-[#94A6BC]">
                  #{evt.step}
                </span>
                <span
                  className="mt-0.5 w-[74px] shrink-0 rounded px-1.5 py-0.5 text-center font-mono-num text-[10px] font-semibold"
                  style={{ backgroundColor: badge.bg, color: badge.color }}
                >
                  {badge.label}
                </span>
                <span className="flex-1 leading-relaxed">{evt.message}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
