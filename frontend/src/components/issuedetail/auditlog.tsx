import { useEffect, useState } from "react";
import { api } from "../../services/api";

type AuditLog = {
  id: string;
  eventType: string;
  oldValue?: string;
  newValue?: string;
  createdAt: string;
  changedBy: {
    name: string;
  };
};

export default function AuditLogModal({issueId, onClose}: { issueId: string; onClose: () => void;}) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  useEffect(() => {
    const fetchLogs = async () => {
      const res = await api.get(`/issue/${issueId}/auditlogs`);
      setLogs(res.data.auditLogs ?? []);
    };

    fetchLogs();
  }, [issueId]);

  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const paginatedLogs = logs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="p-4 border-b border-neutral-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Audit Log</h2>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3 flex-1">

          {paginatedLogs.length === 0 && (
            <p className="text-sm text-neutral-500">
              No audit logs found
            </p>
          )}

          {paginatedLogs.map((log) => (
            <div
              key={log.id}
              className="bg-neutral-800 p-3 rounded hover:bg-neutral-700"
            >

              <div className="flex justify-between items-center text-sm">

                <span className="font-medium text-neutral-200">
                  {log.changedBy.name}
                </span>

                <span className="text-xs px-2 py-0.5 bg-neutral-700 rounded">
                  {log.eventType}
                </span>

              </div>

              {(log.oldValue || log.newValue) && (
                <div className="text-xs text-neutral-400 mt-1">
                  {log.oldValue} → {log.newValue}
                </div>
              )}

              <div className="text-xs text-neutral-500 mt-1">
                {new Date(log.createdAt).toLocaleString()}
              </div>

            </div>
          ))}

        </div>

        <div className="p-3 border-t border-neutral-700 flex justify-between items-center">

          <button
            disabled={currentPage <= 1}
            onClick={() => setPage((prevPage) => Math.max(prevPage - 1, 1))}
            className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-40"
          >
            Prev
          </button>

          <span className="text-sm text-neutral-400">
            Page {currentPage} / {totalPages}
          </span>

          <button
            disabled={currentPage >= totalPages}
            onClick={() => setPage((prevPage) => Math.min(prevPage + 1, totalPages))}
            className="px-3 py-1 bg-neutral-800 rounded disabled:opacity-40"
          >
            Next
          </button>

        </div>

      </div>
    </div>
  );
}