import CompoundInterestCalculator from '@/components/compound-interest-calculator';

export const metadata = {
  title: 'Compound Interest Calculator | Investment Growth Calculator',
  description: 'Calculate your investment growth with compound interest. See how your money grows over time with customizable interest rates and compounding frequencies.',
  openGraph: {
    title: 'Compound Interest Calculator',
    description: 'Calculate your investment growth with compound interest.',
  },
};

export default function Page() {
  return <CompoundInterestCalculator />;
}
