import React, { useRef, useState } from "react";
import apiClient from "../../../services/apiClient";

export interface BulkUploadResult {
  totalRows: number;
  importedCount: number;
  failedCount: number;
  imported: Array<{
    row: number;
    schoolName: string;
    email: string;
    status: string;
  }>;
  failed: Array<{
    row: number;
    schoolName: string;
    reason: string;
  }>;
}

interface BulkSchoolUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (importedCount: number) => void;
}

const SAMPLE_CSV = [
  "schoolName,contactPerson,email,phoneNumber,addressStreet,addressCity,addressState,bankName,bankAccountName,bankAccountNumber,status",
  '"Harbottle College","Mr. Armstrong Ihua","info@harbottlecollege.com","08033785525","1 Barrister Ihua Street, Igbogbo","Ikorodu","Lagos","","","","pending"',
  '"Barton College","Mrs. Olusola Ibidapo-Obe","","08137888826","104 Egbe Road, Ejigbo","Oshodi-Isolo","Lagos","","","","pending"',
].join("\n");

const BulkSchoolUploadModal: React.FC<BulkSchoolUploadModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BulkUploadResult | null>(null);

  if (!open) return null;

  const handleClose = () => {
    setFile(null);
    setError(null);
    setResult(null);
    onClose();
  };

  const handleFileChange = (selected: File | undefined) => {
    if (!selected) return;
    const ext = selected.name.toLowerCase().split(".").pop();
    if (ext !== "csv" && ext !== "xlsx") {
      setError("Please upload a .csv or .xlsx file.");
      setFile(null);
      return;
    }
    setError(null);
    setResult(null);
    setFile(selected);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skulcredit_schools_template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV or Excel (.xlsx) file first.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiClient.post<{ data: BulkUploadResult }>(
        "/admin/schools/bulk-upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      setResult(res.data.data);
      if (res.data.data.importedCount > 0) {
        onSuccess(res.data.data.importedCount);
      }
    } catch (err) {
      setError(
        (err as { message?: string }).message ??
          "Failed to process bulk school upload.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-upload-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-gray-100 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 id="bulk-upload-title" className="text-lg font-bold text-gray-900">
              Bulk Upload Schools
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Upload a CSV or Excel (.xlsx) file to import multiple schools at once.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
            aria-label="Close modal"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
            <div className="text-xs text-gray-600">
              <p className="font-semibold text-gray-800">Supported columns:</p>
              <p className="mt-0.5">
                <code>schoolName</code> (required), <code>contactPerson</code>, <code>email</code>, <code>phoneNumber</code>, <code>addressStreet</code>, <code>addressCity</code>, <code>addressState</code>, <code>bankName</code>, <code>bankAccountNumber</code>, <code>status</code>
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadSample}
              className="text-xs font-semibold text-[#7A0E42] hover:underline shrink-0"
            >
              Download Sample CSV
            </button>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files?.[0]);
            }}
            className="border-2 border-dashed border-gray-300 hover:border-[#7A0E42] rounded-xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-white"
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-[#7A0E42]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-sm font-medium text-gray-700">
              {file ? file.name : "Click or drag a .csv or .xlsx file here"}
            </p>
            <p className="text-xs text-gray-400">
              {file
                ? `${(file.size / 1024).toFixed(1)} KB`
                : "Maximum file size: 5 MB"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-center">
                  <p className="text-xs text-gray-500">Total Rows</p>
                  <p className="text-xl font-bold text-gray-900">{result.totalRows}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-center">
                  <p className="text-xs text-emerald-700">Imported</p>
                  <p className="text-xl font-bold text-emerald-700">{result.importedCount}</p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-center">
                  <p className="text-xs text-amber-700">Skipped / Failed</p>
                  <p className="text-xl font-bold text-amber-700">{result.failedCount}</p>
                </div>
              </div>

              {result.failed.length > 0 && (
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700 border-b border-gray-200">
                    Failed / Duplicate Rows ({result.failed.length})
                  </div>
                  <div className="max-h-44 overflow-y-auto divide-y divide-gray-100 text-xs">
                    {result.failed.map((f, idx) => (
                      <div key={idx} className="px-4 py-2 flex items-center justify-between gap-4">
                        <span className="font-medium text-gray-800 truncate">
                          Row {f.row}: {f.schoolName}
                        </span>
                        <span className="text-red-600 shrink-0">{f.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {result ? "Close" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={!file || uploading}
            onClick={handleUpload}
            className="px-5 py-2 rounded-lg bg-[#7A0E42] text-sm font-semibold text-white hover:bg-[#5e0a31] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? "Importing..." : "Upload & Import"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkSchoolUploadModal;
