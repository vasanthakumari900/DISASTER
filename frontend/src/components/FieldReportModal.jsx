import React, { useState, useEffect } from 'react';
import { FileCheck2, X, Upload, Camera, Check, ShieldCheck, AlertCircle, Eye } from 'lucide-react';
import { apiFetch, apiErrorText } from '../api';

export default function FieldReportModal({ isOpen, onClose, onReportSubmitted }) {
  const [activeSubTab, setActiveSubTab] = useState('submit'); // 'submit' or 'queue'
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [reporterName, setReporterName] = useState('');
  const [state, setState] = useState('Sikkim');
  const [district, setDistrict] = useState('North Sikkim');
  const [lat, setLat] = useState('27.5140');
  const [lon, setLon] = useState('88.5280');
  const [locationDesc, setLocationDesc] = useState('Near Mangan Bridge approach');
  const [category, setCategory] = useState('SLOPE_MOVEMENT');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmissionResult, setLastSubmissionResult] = useState(null);
  const [error, setError] = useState(null);

  const fetchReports = () => {
    apiFetch('/api/field-reports')
      .then(data => setReports(data.reports || []))
      .catch(err => {
        console.error(err);
        setError(apiErrorText(err));
      });
  };

  useEffect(() => {
    if (isOpen) {
      fetchReports();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Keep the request under Vercel's 4.5 MB request body limit.
    if (file.size > 3 * 1024 * 1024) {
      setError('Image is larger than 3 MB. Select a smaller photo.');
      e.target.value = '';
      return;
    }
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result);
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      setError('Latitude must be a number between -90 and 90.');
      return;
    }
    if (!Number.isFinite(lonNum) || lonNum < -180 || lonNum > 180) {
      setError('Longitude must be a number between -180 and 180.');
      return;
    }
    if (!description.trim()) {
      setError('Describe what you observed before you submit.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        reporter_name: reporterName || "Citizen Observer",
        state,
        district,
        lat: latNum,
        lon: lonNum,
        location_description: locationDesc,
        incident_category: category,
        description,
        image_base64: imageBase64 || null
      };

      const data = await apiFetch('/api/field-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      setLastSubmissionResult(data.report);
      fetchReports();
      if (onReportSubmitted) onReportSubmitted();
    } catch (err) {
      console.error(err);
      setError(apiErrorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (reportId, action) => {
    setError(null);
    try {
      await apiFetch(`/api/field-reports/${encodeURIComponent(reportId)}/verify?action=${action}&reviewer=District%20Magistrate%20Operations`, {
        method: 'POST'
      });
      fetchReports();
      if (onReportSubmitted) onReportSubmitted();
    } catch (err) {
      console.error(err);
      setError(apiErrorText(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
      <div className="bg-graphite-900 border border-graphite-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-graphite-800 flex items-center justify-between bg-graphite-950">
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-400" />
                <span>Citizen Field Intelligence & Authority Verification</span>
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Crowdsourced ground observations with AI-assisted scar vision analysis and authoritative disaster review.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-graphite-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-graphite-800 bg-graphite-950/60 px-4 pt-2">
          <button
            onClick={() => { setActiveSubTab('submit'); setLastSubmissionResult(null); }}
            className={`px-4 py-2 text-xs font-mono font-semibold border-b-2 transition-all ${
              activeSubTab === 'submit'
                ? 'border-blue-400 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Submit Field Incident
          </button>
          <button
            onClick={() => setActiveSubTab('queue')}
            className={`px-4 py-2 text-xs font-mono font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeSubTab === 'queue'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Authority Verification Station</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-graphite-800 text-slate-300">
              {reports.length}
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded border border-red-800 bg-red-950/60 p-3 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="break-words">{error}</div>
            </div>
          )}

          {activeSubTab === 'submit' ? (
            <div className="space-y-6">
              {lastSubmissionResult ? (
                <div className="bg-graphite-950 p-5 rounded-lg border border-emerald-800/80 space-y-4">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <ShieldCheck className="w-5 h-5" />
                    <h3 className="text-sm font-bold font-mono uppercase">Incident Lodged Successfully</h3>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1">
                    <p>Report ID: <span className="font-mono text-pralaya-cyan font-bold">{lastSubmissionResult.report_id}</span></p>
                    <p>Status: <span className="font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 uppercase font-bold">{lastSubmissionResult.status}</span></p>
                  </div>

                  {/* AI Vision Analysis Preview */}
                  {lastSubmissionResult.ai_vision_analysis?.analyzed && (
                    <div className="p-3.5 rounded bg-graphite-900 border border-graphite-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between border-b border-graphite-800 pb-1.5">
                        <span className="font-mono font-bold text-pralaya-cyan text-[11px] uppercase">
                          AI-ASSISTED PRELIMINARY VISION ASSESSMENT
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Confidence: {lastSubmissionResult.ai_vision_analysis.model_confidence_pct}%
                        </span>
                      </div>
                      <div className="text-slate-200">
                        Category: <b className="text-amber-300">{lastSubmissionResult.ai_vision_analysis.category}</b>
                      </div>
                      <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-0.5">
                        {lastSubmissionResult.ai_vision_analysis.indicators.map((ind, i) => (
                          <li key={i}>{ind}</li>
                        ))}
                      </ul>
                      <div className="text-[10px] font-mono text-amber-400/90 italic pt-1 border-t border-graphite-800">
                        {lastSubmissionResult.ai_vision_analysis.disclaimer}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => { setLastSubmissionResult(null); setDescription(''); setImageBase64(''); setPreviewUrl(''); }}
                    className="px-4 py-2 rounded bg-graphite-800 text-xs text-slate-200 font-mono hover:bg-graphite-700"
                  >
                    Submit Another Report
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Reporter Name / Agency</label>
                      <input
                        type="text"
                        value={reporterName}
                        onChange={(e) => setReporterName(e.target.value)}
                        placeholder="e.g. Village Guard / Citizen Observer"
                        className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">Incident Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                      >
                        <option value="SLOPE_MOVEMENT">Slope Movement / Progressive Creep</option>
                        <option value="DEBRIS_ON_ROAD">Debris Flow Blocking Road</option>
                        <option value="CRACK_FORMATION">Tension Crack Formation on Slope</option>
                        <option value="WATER_SPRING_EMERGENCE">Sudden Emergence of Muddy Spring Water</option>
                        <option value="ROCKFALL">Rockfall / Boulder Roll</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">State</label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">District</label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 block mb-1">GPS Coordinates (Lat, Lon)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={lat}
                          onChange={(e) => setLat(e.target.value)}
                          placeholder="Lat"
                          className="w-1/2 bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400 font-mono"
                        />
                        <input
                          type="text"
                          value={lon}
                          onChange={(e) => setLon(e.target.value)}
                          placeholder="Lon"
                          className="w-1/2 bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400 font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-slate-400 block mb-1">Location Landmark</label>
                    <input
                      type="text"
                      value={locationDesc}
                      onChange={(e) => setLocationDesc(e.target.value)}
                      placeholder="e.g. NH-10 KM 32 near Teesta Low Dam"
                      className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-slate-400 block mb-1">Visual Observation Notes</label>
                    <textarea
                      rows="3"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe rate of ground displacement, trees tilting, or road pavement subsidence..."
                      className="w-full bg-graphite-950 border border-graphite-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-400"
                      required
                    />
                  </div>

                  {/* Image Attachment with Base64 Preview */}
                  <div>
                    <label className="text-xs font-mono text-slate-400 block mb-1">
                      Attach Field Photo (AI Computer Vision Analysis)
                    </label>
                    <div className="flex items-center space-x-3">
                      <label className="cursor-pointer px-3 py-2 rounded bg-graphite-950 border border-graphite-700 text-xs font-mono text-slate-200 hover:border-pralaya-cyan flex items-center gap-2">
                        <Camera className="w-4 h-4 text-pralaya-cyan" />
                        <span>Select Photographic Evidence</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                      {previewUrl && (
                        <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
                          <Check className="w-4 h-4" />
                          <span>Image Loaded for Vision Analysis</span>
                        </div>
                      )}
                    </div>
                    {previewUrl && (
                      <div className="mt-2 w-32 h-24 rounded overflow-hidden border border-graphite-700">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 rounded bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs font-mono uppercase transition-all flex items-center space-x-2 disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{submitting ? 'Analyzing & Transmitting...' : 'Transmit Field Report'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* Authority Review Queue */
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <span>AUTHORITY VERIFICATION QUEUE (DISTRICT DISASTER CONTROL)</span>
                <span>{reports.length} Total Submissions</span>
              </div>

              {reports.map((r) => (
                <div key={r.report_id} className="bg-graphite-950 p-4 rounded-lg border border-graphite-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-xs text-slate-200">{r.report_id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase ${
                          r.status === 'VERIFIED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                          r.status === 'REJECTED' ? 'bg-red-950 text-red-400 border border-red-800' :
                          'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}>
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium mt-1">{r.location_description} ({r.district}, {r.state})</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      {r.status !== 'VERIFIED' && (
                        <button
                          onClick={() => handleVerify(r.report_id, 'VERIFY')}
                          className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 hover:bg-emerald-900 text-xs font-mono"
                        >
                          Verify As Ground Truth
                        </button>
                      )}
                      {r.status !== 'REJECTED' && (
                        <button
                          onClick={() => handleVerify(r.report_id, 'REJECT')}
                          className="px-2.5 py-1 rounded bg-red-950 text-red-400 border border-red-800 hover:bg-red-900 text-xs font-mono"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-graphite-900 p-2.5 rounded border border-graphite-800/80">
                    "{r.description}"
                  </p>

                  {/* AI Vision Extract */}
                  {r.ai_vision_analysis?.analyzed && (
                    <div className="bg-graphite-900/60 p-2 rounded border border-graphite-800 text-[11px] space-y-1">
                      <div className="flex justify-between font-mono text-pralaya-cyan">
                        <span>AI Vision Result: {r.ai_vision_analysis.category}</span>
                        <span>Confidence: {r.ai_vision_analysis.model_confidence_pct}%</span>
                      </div>
                      <div className="text-slate-400 text-[10px] italic">
                        {r.ai_vision_analysis.disclaimer}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-graphite-800/60">
                    <span>Reporter: {r.reporter_name}</span>
                    <span>Coordinates: {r.lat}°N, {r.lon}°E</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
