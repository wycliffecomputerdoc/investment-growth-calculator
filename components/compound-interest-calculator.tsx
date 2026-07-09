'use client';

import { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChevronUp } from 'lucide-react';

interface CalculationData {
  year: number;
  principal: number;
  interest: number;
  total: number;
}

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
};

const INVESTMENT_TYPES = {
  savings: { name: 'Savings Account', rate: 3.5, compound: 12, color: '#0066cc' },
  cd: { name: 'Certificate of Deposit (CD)', rate: 4.8, compound: 12, color: '#0099ff' },
  moneymarket: { name: 'Money Market Account', rate: 4.5, compound: 12, color: '#33ccff' },
  bonds: { name: 'Bonds', rate: 6.5, compound: 1, color: '#ff9933' },
  stocks: { name: 'Stock Market', rate: 10, compound: 1, color: '#d4ff00' },
  crypto: { name: 'Cryptocurrency', rate: 15, compound: 365, color: '#ff6b6b' },
  shares: { name: 'Shares', rate: 8, compound: 1, color: '#ffa500' },
  fixeddeposit: { name: 'Fixed Deposit', rate: 5.5, compound: 4, color: '#4dd0e1' },
};

export default function CompoundInterestCalculator() {
  const [initialAmount, setInitialAmount] = useState(10000);
  const [annualRate, setAnnualRate] = useState(7);
  const [years, setYears] = useState(30);
  const [compoundFrequency, setCompoundFrequency] = useState(12);
  const [additionalMonthly, setAdditionalMonthly] = useState(100);
  const [currency, setCurrency] = useState<keyof typeof CURRENCIES>('USD');
  const [investmentType, setInvestmentType] = useState<keyof typeof INVESTMENT_TYPES>('stocks');
  const [useCustomRate, setUseCustomRate] = useState(false);

  const currentInvestment = INVESTMENT_TYPES[investmentType];
  const displayRate = useCustomRate ? annualRate : currentInvestment.rate;
  const displayFrequency = useCustomRate ? compoundFrequency : currentInvestment.compound;

  const chartData = useMemo(() => {
    const data: CalculationData[] = [];
    const r = displayRate / 100;
    const n = displayFrequency;

    for (let year = 0; year <= years; year++) {
      // Compound interest formula: A = P(1 + r/n)^(nt)
      const principal = initialAmount + (additionalMonthly * 12 * year);
      const compoundedInitial = initialAmount * Math.pow(1 + r / n, n * year);
      
      // Future value of annuity for monthly contributions
      const fvAnnuity = additionalMonthly * (Math.pow(1 + r / n, n * year) - 1) / (r / n);
      
      const total = compoundedInitial + fvAnnuity;
      const interest = total - principal;

      data.push({
        year,
        principal,
        interest: Math.max(0, interest),
        total,
      });
    }
    return data;
  }, [initialAmount, displayRate, years, displayFrequency, additionalMonthly]);

  const finalData = chartData[chartData.length - 1];
  const totalInvested = initialAmount + (additionalMonthly * 12 * years);
  const totalEarned = finalData.total - totalInvested;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: CURRENCIES[currency].code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">Investment Calculator</h1>
          <p className="text-muted-foreground text-lg">See how your money grows with compound interest over time</p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Input Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Currency Selector */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as keyof typeof CURRENCIES)}
                className="w-full px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {Object.entries(CURRENCIES).map(([key, { name, symbol }]) => (
                  <option key={key} value={key}>
                    {name} ({symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Investment Type Selector */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Investment Type
              </label>
              <select
                value={investmentType}
                onChange={(e) => {
                  setInvestmentType(e.target.value as keyof typeof INVESTMENT_TYPES);
                  setUseCustomRate(false);
                }}
                className="w-full px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {Object.entries(INVESTMENT_TYPES).map(([key, { name, rate }]) => (
                  <option key={key} value={key}>
                    {name} (~{rate}%)
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-3">
                Default rate: <span className="font-semibold text-foreground">{currentInvestment.rate}%</span>
              </p>
            </div>

            {/* Custom Rate Toggle */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCustomRate}
                  onChange={(e) => setUseCustomRate(e.target.checked)}
                  className="w-4 h-4 rounded border-input cursor-pointer"
                />
                <span className="text-sm font-semibold text-foreground">Use custom rate & frequency</span>
              </label>
            </div>

            {/* Initial Investment */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Initial Investment
              </label>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-foreground text-sm">{CURRENCIES[currency].symbol}</span>
                <input
                  type="number"
                  value={initialAmount}
                  onChange={(e) => setInitialAmount(Number(e.target.value))}
                  className="flex-1 px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="1000"
                value={initialAmount}
                onChange={(e) => setInitialAmount(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>

            {/* Annual Rate - Only show if custom */}
            {useCustomRate && (
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <label className="block text-sm font-semibold text-foreground mb-3">
                  Annual Interest Rate
                </label>
                <div className="flex items-center gap-2 mb-4">
                  <input
                    type="number"
                    value={annualRate}
                    onChange={(e) => setAnnualRate(Number(e.target.value))}
                    step="0.1"
                    className="flex-1 px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <span className="text-foreground text-sm">%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="0.1"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>
            )}

            {/* Years */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Investment Period
              </label>
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="number"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="flex-1 px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <span className="text-foreground text-sm">years</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                step="1"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>

            {/* Compounding Frequency - Only show if custom */}
            {useCustomRate && (
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <label className="block text-sm font-semibold text-foreground mb-3">
                  Compounding Frequency
                </label>
                <select
                  value={compoundFrequency}
                  onChange={(e) => setCompoundFrequency(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value={1}>Annually</option>
                  <option value={2}>Semi-Annually</option>
                  <option value={4}>Quarterly</option>
                  <option value={12}>Monthly</option>
                  <option value={365}>Daily</option>
                </select>
              </div>
            )}

            {/* Monthly Contribution */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <label className="block text-sm font-semibold text-foreground mb-3">
                Monthly Contribution
              </label>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-foreground text-sm">{CURRENCIES[currency].symbol}</span>
                <input
                  type="number"
                  value={additionalMonthly}
                  onChange={(e) => setAdditionalMonthly(Number(e.target.value))}
                  className="flex-1 px-3 py-2 bg-secondary text-foreground rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={additionalMonthly}
                onChange={(e) => setAdditionalMonthly(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
          </div>

          {/* Results Cards */}
          <div className="lg:col-span-2 space-y-4">
            {/* Total Value Card */}
            <div className="bg-accent rounded-xl p-8 shadow-lg text-accent-foreground">
              <p className="text-sm font-medium opacity-90 mb-2">Final Investment Value</p>
              <div className="text-5xl font-bold mb-4 flex items-baseline gap-2">
                {formatCurrency(finalData.total)}
                <span className="text-2xl font-semibold text-accent-foreground/70">after {years} years</span>
              </div>
              <div className="flex items-center gap-2 text-accent-foreground/80">
                <ChevronUp className="w-5 h-5" />
                <span className="text-lg">+{formatCurrency(totalEarned)} in growth</span>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <p className="text-xs font-semibold text-muted-foreground mb-2">TOTAL INVESTED</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totalInvested)}</p>
              </div>
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <p className="text-xs font-semibold text-muted-foreground mb-2">EARNINGS</p>
                <p className="text-2xl font-bold text-accent">{formatCurrency(totalEarned)}</p>
              </div>
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <p className="text-xs font-semibold text-muted-foreground mb-2">ROI</p>
                <p className="text-2xl font-bold text-foreground">
                  {totalInvested > 0 ? ((totalEarned / totalInvested) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>

            {/* Growth Chart */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Investment Growth</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="year" stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: `1px solid var(--color-border)`,
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'var(--color-foreground)' }}
                    formatter={(value) => formatCurrency(value as number)}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="var(--color-accent)"
                    strokeWidth={3}
                    dot={false}
                    name="Total Value"
                  />
                  <Line
                    type="monotone"
                    dataKey="principal"
                    stroke="var(--color-muted-foreground)"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 5"
                    name="Amount Invested"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Composition Chart */}
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Investment Composition</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="year" stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: `1px solid var(--color-border)`,
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'var(--color-foreground)' }}
                    formatter={(value) => formatCurrency(value as number)}
                  />
                  <Legend />
                  <Bar dataKey="principal" stackId="a" fill="var(--color-muted)" name="Amount Invested" />
                  <Bar dataKey="interest" stackId="a" fill="var(--color-accent)" name="Earned Interest" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
