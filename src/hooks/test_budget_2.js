const parseBudget = (budgetStr) => {
  if (!budgetStr) return 0;
  const matches = budgetStr.match(/[0-9.]+/g);
  if (!matches) return 0;
  const numbers = matches.map(m => parseFloat(m)).filter(n => !isNaN(n));
  if (numbers.length === 0) return 0;
  let number = Math.max(...numbers);
  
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
console.log(parseBudget('$450 Million+'));
