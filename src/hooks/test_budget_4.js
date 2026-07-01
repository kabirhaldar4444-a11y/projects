const parseBudget = (budgetStr) => {
  if (!budgetStr) return 0;
  
  // Remove everything in parentheses to avoid local currency confusion
  const cleanedStr = budgetStr.replace(/\(.*?\)/g, '');
  
  const matches = cleanedStr.match(/[0-9.]+/g);
  if (!matches) return 0;
  
  const numbers = matches.map(m => parseFloat(m)).filter(n => !isNaN(n));
  if (numbers.length === 0) return 0;
  
  const number = Math.max(...numbers);
  
  const lower = cleanedStr.toLowerCase();
  
  if (lower.includes('million') || /m\b/.test(lower) || /[0-9]m/.test(lower)) {
    return number / 1000;
  }
  
  if (lower.includes('billion') || /b\b/.test(lower) || /[0-9]b/.test(lower)) {
    return number;
  }
  
  return number; 
};

console.log('30 billion', parseBudget('US$30 billion'));
console.log('800M-900M', parseBudget('$800M–$900M'));
console.log('3.5B', parseBudget('$3.5B'));
console.log('1.6-1.7B', parseBudget('$1.6–1.7B (₽133 billion)'));
console.log('100-110 million', parseBudget('≈ $100–110 million (₽9 billion)'));
console.log('0.2 (200 million)', parseBudget('0.2 (A$200 million)'));
console.log('100-150+', parseBudget('100–150+'));
