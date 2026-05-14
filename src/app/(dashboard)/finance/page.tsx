import React from 'react';
import { FinanceService } from '@/services/financeService';
import { FinancePageWrapper } from '@/features/finance/FinancePageWrapper';

export const dynamic = 'force-dynamic';

export default async function FinancePage() {
  const summary = await FinanceService.getFinanceSummary();
  return <FinancePageWrapper summary={summary} />;
}
