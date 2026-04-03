import { useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart3, Play, DollarSign, TrendingUp, AlertTriangle,
  Trophy, ShieldAlert, Layers, Package
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const riskColors = {
  High: { text: 'text-[#D93838]', bg: 'bg-[#FCECEC]', border: 'border-red-200' },
  Medium: { text: 'text-[#B87503]', bg: 'bg-amber-50', border: 'border-amber-200' },
  Low: { text: 'text-[#2D7D46]', bg: 'bg-green-50', border: 'border-green-200' },
};

export default function AnalysisPage() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const data = await api.runAnalysis();
      if (data.success === false) {
        toast.error(data.message || 'No data available');
        setHasRun(true);
        setAnalysis(null);
      } else {
        setAnalysis(data);
        setHasRun(true);
        toast.success('Analysis complete');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to run analysis';
      toast.error(msg);
      setHasRun(true);
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

  // Not run yet
  if (!hasRun && !loading) {
    return (
      <div className="animate-fade-in" data-testid="analysis-page">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Analysis
            </h2>
            <p className="text-sm text-slate-500 mt-1">Run analysis on your uploaded inventory data</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-sm bg-slate-100 flex items-center justify-center mb-6">
            <BarChart3 size={28} strokeWidth={1.4} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Ready to analyze
          </h3>
          <p className="text-sm text-slate-500 max-w-md mb-8">
            Click the button below to run a full analysis on your uploaded product data.
          </p>
          <Button
            onClick={runAnalysis}
            className="rounded-sm bg-[#0F5B5D] hover:bg-[#0C4A4C] text-white px-8 h-10"
            data-testid="run-analysis-button"
          >
            <Play size={16} />
            Run Analysis
          </Button>
        </div>
      </div>
    );
  }

  // Loading
  if (loading) {
    return (
      <div className="animate-fade-in" data-testid="analysis-page">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Analysis
            </h2>
            <p className="text-sm text-slate-500 mt-1">Processing data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4" data-testid="analysis-loading">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-sm p-6">
              <Skeleton className="h-3 w-20 mb-4" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // No data
  if (!analysis) {
    return (
      <div className="animate-fade-in" data-testid="analysis-page">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Analysis
            </h2>
            <p className="text-sm text-slate-500 mt-1">No data available</p>
          </div>
          <Button
            onClick={runAnalysis}
            variant="outline"
            className="rounded-sm border-slate-200"
            data-testid="run-analysis-button"
          >
            <Play size={14} />
            Retry
          </Button>
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center" data-testid="analysis-empty-state">
          <div className="w-16 h-16 rounded-sm bg-slate-100 flex items-center justify-center mb-6">
            <Package size={28} strokeWidth={1.4} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            No data uploaded yet
          </h3>
          <p className="text-sm text-slate-500 max-w-md">
            Upload a CSV file first, then come back to run your analysis.
          </p>
        </div>
      </div>
    );
  }

  const risk = riskColors[analysis.inventoryRisk] || riskColors.Low;

  return (
    <div className="animate-fade-in" data-testid="analysis-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl tracking-tight font-medium text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Analysis
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {analysis.totalProducts} products across {analysis.totalCategories} categories
          </p>
        </div>
        <Button
          onClick={runAnalysis}
          variant="outline"
          className="rounded-sm border-slate-200"
          data-testid="run-analysis-button"
        >
          <Play size={14} />
          Re-run Analysis
        </Button>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">

        {/* Total Revenue */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 animate-fade-in-up stagger-1" data-testid="total-revenue-card">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Total Revenue
            </span>
          </div>
          <p className="font-mono text-3xl lg:text-4xl font-medium tracking-tight text-slate-900" data-testid="total-revenue-value">
            {formatCurrency(analysis.totalRevenue)}
          </p>
        </div>

        {/* Best Category */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 animate-fade-in-up stagger-2" data-testid="best-category-card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Best Category
            </span>
          </div>
          <p className="text-lg font-medium text-slate-900 tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="best-category-value">
            {analysis.bestCategory}
          </p>
          <p className="font-mono text-sm text-slate-500 mt-1">
            {formatCurrency(analysis.bestCategorySales)}
          </p>
        </div>

        {/* Inventory Risk */}
        <div className={`bg-white border rounded-sm p-6 animate-fade-in-up stagger-3 ${risk.border}`} data-testid="inventory-risk-card">
          <div className="flex items-center gap-2 mb-4">
            <ShieldAlert size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Inventory Risk
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={`rounded-sm text-xs font-semibold ${risk.bg} ${risk.text} border-none hover:${risk.bg}`} data-testid="inventory-risk-value">
              {analysis.inventoryRisk}
            </Badge>
            <span className="text-xs text-slate-500">
              {analysis.lowStockItems.length} item{analysis.lowStockItems.length !== 1 ? 's' : ''} below threshold
            </span>
          </div>
        </div>

        {/* Summary Stat */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 animate-fade-in-up stagger-4" data-testid="summary-stat-card">
          <div className="flex items-center gap-2 mb-4">
            <Layers size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Inventory
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl font-medium text-slate-900">{analysis.totalProducts}</span>
            <span className="text-xs text-slate-500">products</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {analysis.totalCategories} categories
          </p>
        </div>

        {/* Top 3 Products */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 md:row-span-2 animate-fade-in-up stagger-3" data-testid="top-products-card">
          <div className="flex items-center gap-2 mb-5">
            <Trophy size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Top 3 Products
            </span>
          </div>
          <div className="space-y-4">
            {analysis.topProducts.map((product, i) => (
              <div key={i} className="flex items-start gap-3" data-testid={`top-product-${i + 1}`}>
                <span className="font-mono text-3xl font-light text-slate-200 leading-none select-none">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {product.productName}
                  </p>
                  <p className="text-xs text-slate-500">{product.category}</p>
                  <p className="font-mono text-sm font-medium text-[#0F5B5D] mt-1">
                    {formatCurrency(product.sales)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Sales Chart */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 md:col-span-2 md:row-span-2 animate-fade-in-up stagger-4" data-testid="category-sales-chart">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={14} className="text-slate-400" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Category Sales
            </span>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analysis.categorySales} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#636871' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#636871', fontFamily: 'IBM Plex Mono' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value) => [`$${value.toLocaleString()}`, 'Sales']}
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #E2E8F0',
                    borderRadius: '2px',
                    fontSize: '12px',
                    fontFamily: 'IBM Plex Mono',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="sales" radius={[2, 2, 0, 0]} maxBarSize={48}>
                  {analysis.categorySales.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === 0 ? '#0F5B5D' : '#2A6E6F'}
                      fillOpacity={1 - i * 0.12}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white border border-slate-200 rounded-sm p-6 animate-fade-in-up stagger-5" data-testid="low-stock-card">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle size={14} className="text-[#D93838]" />
            <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-slate-500">
              Low Stock Alerts
            </span>
          </div>
          {analysis.lowStockItems.length === 0 ? (
            <p className="text-sm text-slate-500">All items are sufficiently stocked</p>
          ) : (
            <div className="space-y-3 max-h-[200px] overflow-y-auto">
              {analysis.lowStockItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between" data-testid={`low-stock-item-${i}`}>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[#D93838] font-medium truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-slate-500">{item.category}</p>
                  </div>
                  <Badge className="rounded-sm text-[10px] bg-[#FCECEC] text-[#D93838] border-none hover:bg-[#FCECEC] ml-2 flex-shrink-0">
                    {item.stock} units
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
