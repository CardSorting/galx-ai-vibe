import React from 'react';

interface LiveAppPreviewProps {
  serverUrl: string;
}

export const LiveAppPreview: React.FC<LiveAppPreviewProps> = ({ serverUrl }) => {
  return (
    <div className="w-full h-full bg-slate-950 flex justify-center items-center overflow-hidden relative">
      {serverUrl ? (
        <iframe
          key={serverUrl}
          src={serverUrl}
          className="w-full h-full border-0 bg-slate-950"
          title="Live App Sandbox"
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 font-sans text-xs">
          <span>Initializing Live App...</span>
        </div>
      )}
    </div>
  );
};
