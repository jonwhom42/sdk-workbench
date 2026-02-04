'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { SurveyList, DEMO_SURVEYS } from './SurveyList';
import { SurveyPreview } from './SurveyPreview';
import { SurveyModeTabs } from './SurveyModeSelector';
import { useWorkbenchStore } from '@/store';
import type { SurveyMode } from '@workbench/types';
import type { Survey } from './SurveyList';

export function SurveyPageContent(): React.ReactElement {
  const { currentSiteKey } = useWorkbenchStore();
  const [selectedSurveyId, setSelectedSurveyId] = React.useState<string | null>(null);
  const [previewMode, setPreviewMode] = React.useState<SurveyMode>('modal');

  // Use demo surveys in demo mode
  const isDemo = !currentSiteKey;
  const surveys = DEMO_SURVEYS;

  const selectedSurvey = selectedSurveyId
    ? surveys.find((s) => s.id === selectedSurveyId)
    : null;

  const handlePreview = (survey: Survey, mode: SurveyMode): void => {
    setSelectedSurveyId(survey.id);
    setPreviewMode(mode);
  };

  const handleCopyId = async (id: string): Promise<void> => {
    await navigator.clipboard.writeText(id);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Survey Testing</h1>
        <p className="text-muted-foreground">
          Preview and test surveys in different display modes
        </p>
      </div>

      {isDemo && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          <p className="text-sm">
            <span className="font-medium">Demo Mode:</span> Showing sample surveys.
            {!currentSiteKey && ' Select a site to view real survey data.'}
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Survey List */}
        <div>
          <SurveyList
            surveys={surveys}
            selectedId={selectedSurveyId}
            onSelect={setSelectedSurveyId}
            onPreview={handlePreview}
            onCopyId={handleCopyId}
          />
        </div>

        {/* Preview Area */}
        <div className="space-y-4">
          {selectedSurvey ? (
            <>
              {/* Mode selector */}
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Preview Mode</h3>
                <SurveyModeTabs
                  value={previewMode}
                  onChange={setPreviewMode}
                />
              </div>

              {/* Preview */}
              <SurveyPreview
                surveyId={selectedSurvey.id}
                surveyName={selectedSurvey.name}
                mode={previewMode}
                onClose={() => setSelectedSurveyId(null)}
                className="min-h-[500px]"
              />
            </>
          ) : (
            <div className="rounded-lg border bg-card p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
              <p className="text-muted-foreground mb-2">
                Select a survey to preview
              </p>
              <p className="text-xs text-muted-foreground">
                Click on a survey from the list or use the Preview button
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
