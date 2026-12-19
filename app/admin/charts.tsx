"use client";
import { useState } from "react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
  LineChart,
} from "recharts";
import {
  active,
  day,
  statuses,
  type Job,
  type Candidate,
} from "../../lib/model";
export default function Charts({
  jobs,
  all,
}: {
  jobs: Job[];
  all: Candidate[];
}) {
  const [period, P] = useState("All dates"),
    [from, F] = useState(""),
    [to, T] = useState("");
  const today = day();
  const start =
    period === "Custom"
      ? from
      : period === "Today"
        ? today
        : period === "This month"
          ? today.slice(0, 7)
          : period === "All dates"
            ? ""
            : day(
                new Date(
                  Date.parse(today) -
                    (period.includes("7") ? 6 : 29) * 86400000,
                ),
              );
  const list = all.filter(
    (a) =>
      day(new Date(a.created)) >= start &&
      day(new Date(a.created)) <= ((period === "Custom" && to) || today),
  );
  const chart = (title: string, values: string[], trend = false) => {
    const data = [...new Set(values.sort())].map((name) => ({
      name,
      count: values.filter((v) => v === name).length,
    }));
    const C = trend ? LineChart : BarChart;
    return (
      <div className="card" key={title}>
        <h3>{title}</h3>
        {data.length ? (
          <ResponsiveContainer width="100%" height={215}>
            <C data={data}>
              <XAxis dataKey="name" fontSize={11} />
              <YAxis allowDecimals={false} width={28} />
              <Tooltip />
              {trend ? (
                <Line dataKey="count" stroke="#07564d" strokeWidth={3} />
              ) : (
                <Bar dataKey="count" radius={[8, 8, 0, 0]} fill="#177668" />
              )}
            </C>
          </ResponsiveContainer>
        ) : (
          <p>No applications in this period.</p>
        )}
      </div>
    );
  };
  return (
    <>
      <div className="row filters">
        <select
          aria-label="Application dates"
          onChange={(e) => P(e.target.value)}
        >
          {[
            "All dates",
            "Today",
            "Last 7 days",
            "Last 30 days",
            "This month",
            "Custom",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {period === "Custom" && (
          <>
            <input
              aria-label="From"
              type="date"
              onChange={(e) => F(e.target.value)}
            />
            <input
              aria-label="To"
              type="date"
              onChange={(e) => T(e.target.value)}
            />
          </>
        )}
      </div>
      <div className="gridCards">
        {[
          "Total applications",
          "New applications",
          "Active vacancies",
          "Shortlisted",
          "Interviews scheduled",
          "Selected",
        ].map((s, i) => (
          <div className="card" key={s}>
            {s}
            <h2>
              {i === 0
                ? list.length
                : i === 2
                  ? jobs.filter(active).length
                  : list.filter(
                      (a) => a.status === statuses[[0, 0, 0, 2, 3, 4][i]],
                    ).length}
            </h2>
          </div>
        ))}
      </div>
      <div className="gridCards">
        {chart(
          "Application trends",
          list.map((a) => day(new Date(a.created))),
          true,
        )}
        {chart(
          "Applications by role",
          list.map((a) => a.title),
        )}
        {chart(
          "Current status",
          list.map((a) => a.status),
        )}
        {chart(
          "Monthly activity",
          list.map((a) => day(new Date(a.created)).slice(0, 7)),
        )}
        <div className="card">
          <h3>Recruitment funnel</h3>
          {statuses.slice(0, 5).map((s) => (
            <div key={s}>
              {s} ·{" "}
              {list.filter((a) => a.history.some((h) => h.status === s)).length}
              <progress
                value={
                  list.filter((a) => a.history.some((h) => h.status === s))
                    .length
                }
                max={list.length || 1}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
