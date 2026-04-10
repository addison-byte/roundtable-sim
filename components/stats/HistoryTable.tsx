'use client';

import type { HistoryEntry } from '@/types';

interface HistoryTableProps {
  history: HistoryEntry[];
}

export default function HistoryTable({ history }: HistoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-gray-500 uppercase border-b border-gray-800">
            <th className="text-left pb-2 pr-4 font-medium">#</th>
            <th className="text-left pb-2 pr-4 font-medium">N</th>
            <th className="text-left pb-2 pr-4 font-medium">Mode</th>
            <th className="text-left pb-2 pr-4 font-medium">Start Seat</th>
            <th className="text-left pb-2 pr-4 font-medium">Result</th>
            <th className="text-right pb-2 font-medium">Final Tally</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry, idx) => (
            <tr
              key={entry.id}
              className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
            >
              <td className="py-2 pr-4 text-gray-500">{history.length - idx}</td>
              <td className="py-2 pr-4 text-gray-300">{entry.n}</td>
              <td className="py-2 pr-4">
                <span className={`text-xs font-medium ${entry.mode === 'fixed' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                  {entry.mode}
                </span>
              </td>
              <td className="py-2 pr-4 text-gray-400">{entry.startSeat}</td>
              <td className="py-2 pr-4">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                  entry.result === 'success'
                    ? 'bg-emerald-900/50 text-emerald-400'
                    : 'bg-red-900/50 text-red-400'
                }`}>
                  {entry.result === 'success' ? '✓ success' : '✗ failed'}
                </span>
              </td>
              <td className={`py-2 text-right font-mono font-medium ${
                entry.finalTally < 0 ? 'text-red-400' : 'text-gray-300'
              }`}>
                {entry.finalTally >= 0 ? `+${entry.finalTally}` : entry.finalTally}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
