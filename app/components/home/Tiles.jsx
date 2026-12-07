"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function Tiles({ workExperience = [], showHeading = true }) {
  const [expandedRole, setExpandedRole] = useState(null);

  const roles = useMemo(
    () => [
      {
        id: "software-engineer",
        title: "Software Engineer",
        duration: "2025 - now",
        detail: "Building web interfaces, agents and microservices at Tesla.",
      },
      {
        id: "sr-intern",
        title: "Sr. Intern",
        duration: "May 25",
        detail:
          workExperience[0]?.roledesc ??
          "Built a design system coding agent adopted by 800+ frontend developers.",
      },
      {
        id: "intern",
        title: "Intern",
        duration: "May 24",
        detail:
          workExperience[1]?.roledesc ??
          "Built key Tesla Insurance features across web and mobile surfaces.",
      },
    ],
    [workExperience]
  );

  const toggleRole = (roleId) => {
    setExpandedRole((currentRole) =>
      currentRole === roleId ? null : roleId
    );
  };

  return (
    <div className="flex flex-col">
      {showHeading ? (
        <h4 className="mb-2 opacity-60 font-medium text-section-heading">
          EXPERIENCE
        </h4>
      ) : null}
      <div>
        <div className="flex flex-col gap-3 w-full">
          <div className="flex flex-row items-center gap-1.5">
            <h2 className="text-sm font-medium text-white">Tesla</h2>
            <Link
              href="https://www.tesla.com/drive"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tesla"
              className="text-white/45 transition-colors hover:text-white"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {roles.map((role) => {
              const isExpanded = expandedRole === role.id;

              return (
                <div key={role.id} className="py-3 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleRole(role.id)}
                    aria-expanded={isExpanded}
                    className="group flex w-full items-center gap-3 text-left"
                  >
                    <span className="min-w-0 text-white/85 transition-colors group-hover:text-white">
                      {role.title}
                    </span>
                    <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums text-white/45">
                      <span>{role.duration}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-white/40 transition-transform duration-200 ease-out group-hover:text-white/80 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pt-2 pr-8 text-xs leading-relaxed text-white/55 text-pretty">
                        {role.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
