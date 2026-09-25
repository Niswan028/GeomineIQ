import { useEffect, useMemo, useRef, useState } from 'react';
import { BsFiletypeDoc, BsFiletypePdf, BsFiletypeXlsx } from 'react-icons/bs';
import { HiOutlineCloudArrowUp, HiOutlineDocument, HiOutlinePhoto, HiOutlineCheckCircle } from 'react-icons/hi2';
import api from '../api/client';
import ProcessingPipeline from '../components/ProcessingPipeline';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';

const fileTypes = {
  pdf: { label: 'PDF', icon: BsFiletypePdf, accept: '.pdf' },
  docx: { label: 'DOCX', icon: BsFiletypeDoc, accept: '.docx' },
  doc: { label: 'DOC', icon: BsFiletypeDoc, accept: '.doc' },
  xlsx: { label: 'XLSX', icon: BsFiletypeXlsx, accept: '.xlsx' },
  xls: { label: 'XLS', icon: BsFiletypeXlsx, accept: '.xls' },
  csv: { label: 'CSV', icon: BsFiletypeXlsx, accept: '.csv' },
  tsv: { label: 'TSV', icon: BsFiletypeXlsx, accept: '.tsv' },
  png: { label: 'PNG', icon: HiOutlinePhoto, accept: '.png' },
  jpg: { label: 'JPG', icon: HiOutlinePhoto, accept: '.jpg,.jpeg' },
  jpeg: { label: 'JPEG', icon: HiOutlinePhoto, accept: '.jpeg' },
  bmp: { label: 'BMP', icon: HiOutlinePhoto, accept: '.bmp' },
  tiff: { label: 'TIFF', icon: HiOutlinePhoto, accept: '.tiff,.tif' },
  tif: { label: 'TIF', icon: HiOutlinePhoto, accept: '.tif' },
  txt: { label: 'TXT', icon: HiOutlineDocument, accept: '.txt' }
};

const acceptedMime = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'text/tab-separated-values',
  'image/png',
  'image/jpeg',
  'image/bmp',
  'image/tiff',
  'text/plain'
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
      const serverError = err.response?.data?.message || err.response?.data?.error || err.message;
      setError(serverError || 'Upload failed. Please try again.');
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
      <PageHeader
        label="Document Ingestion & Multi-Format OCR"
        title="Ingest Geological & Mining Documents"
        description="Upload scanned borehole lithologs, parliamentary replies, subsidiary spreadsheets, and statutory environmental notices into GeoMineIQ."
        actions={
          <Button type="button" variant="secondary" onClick={handleBrowse}>
            <HiOutlineCloudArrowUp className="h-4 w-4" />
            <span>Browse files</span>
          </Button>
        }
      />

      <div
          onDrop={handleDrop}
          onDragOver={(event) => event.preventDefault()}
          onDragEnter={(event) => event.preventDefault()}
          className="mt-8 rounded-3xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-10 text-center text-zinc-600 transition hover:border-emerald-500 hover:bg-emerald-50"
          role="button"
          tabIndex={0}
          onClick={handleBrowse}
        >
          <p className="text-lg font-medium text-zinc-900">{dropZoneText}</p>
          <p className="mt-2 text-sm text-zinc-500">Accepted: PDF, PNG, JPG, XLSX, DOCX</p>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {selectedFile && (
          <div className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600">
                  <SelectedIcon className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-zinc-900">{selectedFile.name}</p>
                  <p className="text-sm text-zinc-600">{selectedMeta?.label} • {formatSize(selectedFile.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading}
                className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? 'Uploading…' : 'Upload document'}
              </button>
            </div>

            {uploading && (
              <div className="mt-4 rounded-full bg-zinc-200 p-1">
                <div
                  className="h-2 rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        )}

        {uploadResult && (
          <div className="mt-8 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-zinc-900">Upload successful</h2>
                <p className="mt-1 text-zinc-600">Document processed and stored securely.</p>
              </div>
              <div className="flex items-center gap-3 rounded-3xl bg-emerald-100 px-4 py-3 text-emerald-800">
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
                <div key={item.label} className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.24em] text-zinc-600">{item.label}</p>
                  <p className="mt-2 text-sm font-semibold text-zinc-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <ProcessingPipeline activeStep={uploadResult ? 4 : selectedFile ? 1 : 0} />

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900">Uploaded documents</h2>
              <p className="mt-1 text-zinc-600">Recent uploads are listed below. The table refreshes after every successful upload.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm text-zinc-700">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-600">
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
                    <td colSpan="5" className="px-4 py-8 text-center text-zinc-600">
                      No uploaded documents yet.
                    </td>
                  </tr>
                ) : (
                  safeDocuments.map((doc, index) => (
                    <tr key={doc._id || `${doc.filename}-${index}`} className="border-b border-zinc-100">
                      <td className="px-4 py-4 text-zinc-900">{doc.filename || doc.name}</td>
                      <td className="px-4 py-4 text-zinc-700">{doc.type || doc.documentType || 'Unknown'}</td>
                      <td className="px-4 py-4 text-zinc-700">{doc.status || 'Complete'}</td>
                      <td className="px-4 py-4 text-zinc-700">{doc.createdAt ? new Date(doc.createdAt).toLocaleString() : doc.uploadDate ? new Date(doc.uploadDate).toLocaleString() : '-'}</td>
                      <td className="px-4 py-4 text-zinc-700">{doc.hash ? doc.hash.slice(0, 10) : (doc.sha256 ? doc.sha256.slice(0, 10) : '-')}</td>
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
