const STORAGE_KEY = 'travelgenie-trip-budgets';

export function getTripBudgets() {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new Error(`Could not read saved budgets. ${error.message}`);
  }

  if (!raw) return {};

  try {
    const budgets = JSON.parse(raw);
    if (!budgets || typeof budgets !== 'object' || Array.isArray(budgets)) {
      throw new Error('Saved budget data has an invalid format.');
    }
    return budgets;
  } catch (error) {
    throw new Error(`Could not read saved budgets. ${error.message}`);
  }
}

export function saveTripBudgets(budgets) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
  } catch (error) {
    throw new Error(`Could not save your budget. ${error.message}`);
  }
}
