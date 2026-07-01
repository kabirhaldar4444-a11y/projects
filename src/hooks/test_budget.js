const parseBudget = (budgetStr) => {
  if (!budgetStr) return 0;
  const cleaned = budgetStr.toLowerCase().replace(/[^0-9.]/g, '');
  const number = parseFloat(cleaned);
  if (isNaN(number)) return 0;
  
  if (budgetStr.toLowerCase().includes('billion')) {
    return number;
  }
  if (budgetStr.toLowerCase().includes('million')) {
    return number / 1000;
  }
  return number;
};

console.log(parseBudget('$1.3 - $2.1+ billion'));
console.log(parseBudget('$20 - $30 Billion'));
console.log(parseBudget('$1 - $40 Billion'));
console.log(parseBudget('$12+ Billion'));
console.log(parseBudget('6 Billion'));
