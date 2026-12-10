import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, RotateCcw } from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

export const SystemModals: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetDemoData,
    settingsOpen,
    setSettingsOpen,
    helpOpen,
    setHelpOpen,
  } = useTraceSure();

  const [threshold, setThreshold] = useState(String(settings.coldChainThresholdC));
  const [slaMin, setSlaMin] = useState(String(settings.mockRecallSlaMin));
  const [defaultHub, setDefaultHub] = useState(settings.defaultHub);
  const [autoHold, setAutoHold] = useState(settings.autoHoldOnExcursion);

  useEffect(() => {
    setThreshold(String(settings.coldChainThresholdC));
    setSlaMin(String(settings.mockRecallSlaMin));
    setDefaultHub(settings.defaultHub);
    setAutoHold(settings.autoHoldOnExcursion);
  }, [settings, settingsOpen]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      coldChainThresholdC: parseFloat(threshold) || 6.0,
      mockRecallSlaMin: parseInt(slaMin, 10) || 120,
      defaultHub,
      autoHoldOnExcursion: autoHold,
    });
    setSettingsOpen(false);
  };

  return (
    <>
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h2 id="settings-modal-title" className="font-headline text-title-lg text-light-on-surface">
                  TraceSure Compliance Settings
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Configure cold-chain excursion limits and recall SLA thresholds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="set-temp" className="block font-label text-label-md text-light-on-surface mb-1">
                    Cold-Chain Max Temp (°C)
                  </label>
                  <input
                    id="set-temp"
                    type="number"
                    step="0.5"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-sla" className="block font-label text-label-md text-light-on-surface mb-1">
                    Mock Recall SLA (mins)
                  </label>
                  <input
                    id="set-sla"
                    type="number"
                    value={slaMin}
                    onChange={(e) => setSlaMin(e.target.value)}
                    className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-mono text-mono-sm focus:border-light-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="set-hub" className="block font-label text-label-md text-light-on-surface mb-1">
                  Primary Operations Hub
                </label>
                <select
                  id="set-hub"
                  value={defaultHub}
                  onChange={(e) => setDefaultHub(e.target.value)}
                  className="w-full px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-body text-body-sm focus:border-light-secondary focus:outline-none"
                >
                  <option value="Hyderabad Hub">Hyderabad Hub</option>
                  <option value="Bengaluru Cold Storage">Bengaluru Cold Storage</option>
                  <option value="Vijayawada Depot">Vijayawada Depot</option>
                  <option value="Chennai Distribution">Chennai Distribution</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoHold}
                  onChange={(e) => setAutoHold(e.target.checked)}
                  className="rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  Automatically quarantine downstream batches on cold-chain excursion
                </span>
              </label>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setSettingsOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                  >
                    Save Settings
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-success" />
                <h2 id="help-modal-title" className="font-headline text-title-lg text-light-on-surface">
                  FSSAI &amp; ISO 22005 Traceability Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="p-3.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
                <h3 className="font-title text-title-md text-light-on-surface">
                  1-Up / 1-Down Genealogy Standard
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Every finished batch (FB-YYYY-NNN) links directly to its consumed raw material lots
                  (RM-YYYY-NNN), production order (PO-YYYY-NNN), warehouse bay, and distributor shipment.
                </p>
              </div>
              <div className="p-3.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Cold-Chain &amp; Quarantine Protocol
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Excursions above {settings.coldChainThresholdC}°C trigger an immediate hold on the
                  raw lot and flag downstream production batches in Quality Control and Dispatch QR verification.
                </p>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
