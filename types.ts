
export enum DepartmentName {
  OPERATIONS = 'Operations',
  FINANCE = 'Finance',
  SALES_MARKETING = 'Sales & Marketing',
  HUMAN_RESOURCES = 'Human Resources',
  ENGINEERING = 'Engineering'
}

export interface Transaction {
  id: string;
  amount: number;
  contributor: string;
  department: DepartmentName;
  date: string;
  reference: string; // M-Pesa Code
  status: 'verified' | 'pending';
  isPledgeRedemption?: boolean;
}

export interface Pledge {
  id: string;
  amount: number;
  contributor: string;
  department: DepartmentName;
  date: string;
  status: 'pending' | 'partially_redeemed' | 'redeemed';
  redeemedAmount: number;
}

export interface DepartmentStats {
  name: DepartmentName;
  totalRaised: number;
  memberCount: number;
  target: number;
}

export interface AppState {
  transactions: Transaction[];
  pledges: Pledge[];
  targetGoal: number;
  departments: DepartmentStats[];
}
