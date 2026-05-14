/**
 * DTO — BranchMonthlyExpenseSummary
 *
 * Output shape for the dashboard cards. One per active branch.
 * Amount is expressed in minor units (cents) to match the Money VO.
 */
export interface BranchMonthlyExpenseSummaryDto {
  branchId: string;
  branchName: string;
  totalCents: number;
  currency: string;
}
