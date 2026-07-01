import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { ProjectData } from '../types';

const SHEET_URLS = [
  'https://docs.google.com/spreadsheets/d/1vWyDm-L_yKe_3gH-j1qJ94lpcayoG_gq-14dI4oZKjI/export?format=csv&gid=1633684811',
  'https://docs.google.com/spreadsheets/d/1vWyDm-L_yKe_3gH-j1qJ94lpcayoG_gq-14dI4oZKjI/export?format=csv&gid=0',
  'https://docs.google.com/spreadsheets/d/1DAz0b3NiXrm2ZUul4eWCyKnyW69y0CyB1vlUVj61nG4/export?format=csv&gid=2081111157'
];

// Helper to parse budget strings into numerical values (in billions) for easier sorting/filtering
const parseBudget = (budgetStr: string): number => {
  if (!budgetStr) return 0;
  
  // Remove everything in parentheses to avoid local currency confusion (e.g. "(₽133 billion)")
  const cleanedStr = budgetStr.replace(/\(.*?\)/g, '');
  
  // Extract all numeric values from the string
  const matches = cleanedStr.match(/[0-9.]+/g);
  if (!matches) return 0;
  
  // Convert to floats and filter out any NaNs
  const numbers = matches.map(m => parseFloat(m)).filter(n => !isNaN(n));
  if (numbers.length === 0) return 0;
  
  // Use the maximum value in case it's a range (e.g. $1.3 - $2.1 billion)
  const number = Math.max(...numbers);
  
  const lower = cleanedStr.toLowerCase();
  
  // Check for million ('million', 'm')
  if (lower.includes('million') || /m\b/.test(lower) || /[0-9]m/.test(lower)) {
    return number / 1000;
  }
  
  // Check for billion ('billion', 'b') - Default is also billion
  if (lower.includes('billion') || /b\b/.test(lower) || /[0-9]b/.test(lower)) {
    return number;
  }
  
  return number;
};

const adjustDeadline = (deadline: string): string => {
  if (!deadline) return '';
  let updated = deadline;
  updated = updated.replace(/2025/g, '2027');
  updated = updated.replace(/2026/g, '2028');
  updated = updated.replace(/2027/g, '2029');
  return updated;
};

const fetchAndParseCSV = (url: string): Promise<ProjectData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData: ProjectData[] = (results.data as any[])
          .filter(row => row.Project && row.Project.trim() !== '') // Ensure project exists
          .map(row => {
            let budget = row.Budget || '';
            
            // Override budget for National Industrial Corridor Development Programme
            if (row.Project && row.Project.trim() === 'National Industrial Corridor Development Programme') {
              budget = 'USD 3.4 billion';
            }
            
            return {
              Country: row.Country || '',
              Project: row.Project || '',
              Summary: row['Summary '] || row.Summary || '', // Handle the trailing space in column name
              Category: row.Category || '',
              Area: row.Area || '',
              Budget: budget,
              Deadline: adjustDeadline(row.Deadline || ''),
              Location: row.Location || '',
              ParsedBudget: parseBudget(budget)
            };
          });
        resolve(parsedData);
      },
      error: (err: any) => {
        reject(new Error(err.message || 'Failed to fetch data'));
      }
    });
  });
};

export const useGoogleSheet = () => {
  const [data, setData] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all sheets in parallel with a cache buster to bypass browser caching
        const results = await Promise.all(SHEET_URLS.map(url => fetchAndParseCSV(`${url}&t=${new Date().getTime()}`)));
        
        // Combine the results from all sheets
        let combinedData = results.flat();
        
        // Some rows might be missing Country if they are grouped, let's carry forward the last seen country
        let lastCountry = '';
        const cleanedData = combinedData.map(row => {
          if (row.Country && row.Country.trim() !== '') {
            lastCountry = row.Country.trim();
          } else {
            row.Country = lastCountry;
          }
          return row;
        });

        setData(cleanedData);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'An error occurred');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};
