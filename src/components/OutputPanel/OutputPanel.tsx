import { useDCF } from '../../context/DCFContext.js';
import { ValuationHeadline } from './ValuationHeadline.js';
import { ValueBridge } from './ValueBridge.js';
import { ProjectionTable } from './ProjectionTable.js';
import { RevenueChart } from './RevenueChart.js';
import { FCFChart } from './FCFChart.js';
import { PVContributionChart } from './PVContributionChart.js';
import { SensitivityHeatmap } from './SensitivityHeatmap.js';

export function OutputPanel() {
  const { output } = useDCF();

  if (output.errors.length > 0 && !output.result) {
    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <div className="text-red-400 text-4xl mb-3">&#9888;</div>
            <h2 className="text-lg font-semibold text-red-700 mb-2">Cannot Compute Valuation</h2>
            {output.errors.map((e, i) => (
              <p key={i} className="text-sm text-red-600 mb-1">{e.message}</p>
            ))}
            <p className="text-xs text-red-400 mt-3">Fix the errors in the input panel to proceed.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!output.result) return null;

  return (
    <div className="flex-1 p-6 overflow-y-auto bg-slate-50">
      <div className="max-w-5xl mx-auto">
        <ValuationHeadline />
        <ValueBridge />
        <ProjectionTable />

        <div className="grid grid-cols-2 gap-4 mb-6">
          <RevenueChart />
          <FCFChart />
        </div>

        <PVContributionChart />
        <SensitivityHeatmap />
      </div>
    </div>
  );
}
