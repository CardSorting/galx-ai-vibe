import React from 'react';
import { AstCodeDiffInspectorModal } from '@/components/Vibecoding/AstCodeDiffInspectorModal';

export default async function DiffRoutePage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const resolvedParams = await params;
  const appId = resolvedParams.appId;

  return (
    <div className="h-screen w-screen bg-slate-950 flex items-center justify-center p-4">
      <AstCodeDiffInspectorModal
        isOpen={true}
        onClose={() => {}}
        passNumber={1}
        promptSummary={`AST Modifications for ${appId}`}
      />
    </div>
  );
}
