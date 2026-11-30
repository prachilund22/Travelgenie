import { apiRequest } from './api'

export async function getTripBudgets() {
  const { budgets } = await apiRequest('/api/budgets')
  return budgets
}

export async function saveTripBudgets(budgets) {
  const result = await apiRequest('/api/budgets', {
    method: 'PUT',
    body: { budgets },
  })
  return result.budgets
}
