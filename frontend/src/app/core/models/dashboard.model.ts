export interface ExpenseItem {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  date: string;
}

export interface ExpenseSummary {
  total: number;
  budget: number;
  budgetPerPerson: number;
  remaining: number;
  items: ExpenseItem[];
}

export interface DashboardData {
  itinerary: any[];
  documents: any[];
  expenses: ExpenseSummary;
  polls: any[];
}

export interface ItineraryDay {
  id: string;
  date: string | Date;
  dayIndex: number;
  items: any[];
  isCompleted: boolean;
  title?: string;
}
