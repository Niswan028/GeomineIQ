import { useEffect, useMemo, useRef, useState } from 'react';
import { BsFiletypeDoc, BsFiletypePdf, BsFiletypeXlsx } from 'react-icons/bs';
import { HiOutlineCloudArrowUp, HiOutlineDocument, HiOutlinePhoto, HiOutlineCheckCircle } from 'react-icons/hi2';
import api from '../api/client';
import ProcessingPipeline from "../components/ProcessingPipeline";

const fileTypes = {
  pdf: { label: 'PDF', icon: BsFiletypePdf, accept: '.pdf' },
  docx: { label: 'DOCX', icon: BsFiletypeDoc, accept: '.docx' },
  xlsx: { label: 'XLSX', icon: BsFiletypeXlsx, accept: '.xlsx' },
  png: { label: 'PNG', icon: HiOutlinePhoto, accept: '.png' },
  jpg: { label: 'JPG', icon: HiOutlinePhoto, accept: '.jpg,.jpeg' }
};

const acceptedMime = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg'
];

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getFileMeta(file) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  return fileTypes[ext] || { label: file.type || 'File', icon: HiOutlineDocument };
}

export default function Upload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const dropZoneText = useMemo(
    () => 'Drag a PDF, PNG, JPG, XLSX, or DOCX file here or click to browse.',
    []
  );

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents');
      const docs = Array.isArray(response.data)
        ? response.data
        : response.data.documents || [];
      setDocuments(Array.isArray(docs) ? docs : []);
    } catch (err) {
      console.error('Fetch documents error', err);
      setError('Unable to load previous uploads.');
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!acceptedMime.includes(file.type) && !Object.keys(fileTypes).includes(file.name.split('.').pop()?.toLowerCase())) {
      setError('Unsupported file type.');
      return;
    }
    setError('');
    setUploadResult(null);
    setSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    handleFile(file);
  };

  const handleBrowse = () => fileInputRef.current?.click();

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);

    setUploading(true);
    setUploadProgress(0);
    setError('');

    try {
      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        }
      });

      const data = response.data || {};
      const documentData = data.document || data;
      setUploadResult({
        name: selectedFile.name,
        type: documentData.type || getFileMeta(selectedFile).label,
        status: documentData.status || 'Processed',
        hash: documentData.hash || documentData.sha256 || documentData.fileHash || 'Unknown'
      });
      setSelectedFile(null);
      await fetchDocuments();
    } catch (err) {
      console.error('Upload error', err);
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const selectedMeta = selectedFile ? getFileMeta(selectedFile) : null;
  const SelectedIcon = selectedMeta?.icon;
  const safeDocuments = Array.isArray(documents) ? documents : [];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 rounded-3xl border border-slate-700/60 bg-[#1e293b] p-6 shadow-2xl shadow-black/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Upload Document</h1>
            <p className="mt-2 max-w-2xl text-slate-400">
              Drag and drop documents or browse to upload plant manuals, inspection reports, and safety records.
            </p>
          </div>
          <button
            type="button"
            onClick={handleBrowse}
            className="inline-flex items-center gap-2 rounded-full bg-green-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-green-400"
          >
            <HiOutlineCloudArrowUp className="h-5 w-5" /> Browse files
          </button>
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={(event) => event.preventDefault()}
          onDragEnter={(event) => event.preventDefault()}
          className="mt-8 rounded-3xl border-2 border-dashed border-slate-600 bg-[#0f172a] p-10 text-center text-slate-300 transition hover:border-green-500/80 hover:bg-slate-950/40"
          role="button"
          tabIndex={0}
          onClick={handleBrowse}
        >
          <p className="text-lg font-medium text-white">{dropZoneText}</p>
          <p className="mt-2 text-sm text-slate-500">Accepted: PDF, PNG, JPG, XLSX, DOCX</p>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {selectedFile && (
          <div className="mt-8 rounded-3xl border border-slate-700/60 bg-[#0f172a] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-green-500/10 p-4 text-green-400">
                  <SelectedIcon className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">{selectedFile.name}</p>
                  <p className="text-sm text-slate-400">{selectedMeta?.label} • {formatSize(selectedFile.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="inline-flex items-center justify-center rounded-full bg-green-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? 'Uploading…' : 'Upload document'}
              </button>
            </div>

            {uploading && (
              <div className="mt-4 rounded-full bg-slate-800 p-1">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        )}

        {uploadResult && (
          <div className="mt-8 rounded-3xl border border-green-500/30 bg-[#0f172a] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Upload successful</h2>
                <p className="mt-1 text-slate-400">Document processed and stored securely.</p>
              </div>
              <div className="flex items-center gap-3 rounded-3xl bg-green-500/10 px-4 py-3 text-green-300">
                <HiOutlineCheckCircle className="h-7 w-7 animate-pulse" />
                <span className="text-sm font-semibold">Verified</span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Document name', value: uploadResult.name },
                { label: 'Document type', value: uploadResult.type },
                { label: 'Status', value: uploadResult.status },
                { label: 'SHA256 hash', value: uploadResult.hash }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-slate-700/60 bg-[#1e293b] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-sm font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <ProcessingPipeline activeStep={uploadResult ? 4 : selectedFile ? 1 : 0} />

        <div className="rounded-3xl border border-slate-700/60 bg-[#1e293b] p-6 shadow-2xl shadow-black/20">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Uploaded documents</h2>
              <p className="mt-1 text-slate-400">Recent uploads are listed below. The table refreshes after every successful upload.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-slate-700/60 text-slate-500">
                  <th className="px-4 py-3">Filename</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Upload date</th>
                  <th className="px-4 py-3">Hash</th>
                </tr>
              </thead>
              <tbody>
                {safeDocuments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                      No uploaded documents yet.
                    </td>
                  </tr>
                ) : (
                  safeDocuments.map((doc, index) => (
                    <tr key={doc._id || `${doc.filename}-${index}`} className="border-b border-slate-700/50">
                      <td className="px-4 py-4 text-white">{doc.filename || doc.name}</td>
                      <td className="px-4 py-4 text-slate-300">{doc.type || doc.documentType || 'Unknown'}</td>
                      <td className="px-4 py-4 text-slate-300">{doc.status || 'Complete'}</td>
                      <td className="px-4 py-4 text-slate-300">{doc.createdAt ? new Date(doc.createdAt).toLocaleString() : doc.uploadDate ? new Date(doc.uploadDate).toLocaleString() : '-'}</td>
                      <td className="px-4 py-4 text-slate-300">{doc.hash ? doc.hash.slice(0, 10) : (doc.sha256 ? doc.sha256.slice(0, 10) : '-')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
