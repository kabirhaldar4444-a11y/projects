const Papa = require('papaparse');
const https = require('https');

const url = 'https://docs.google.com/spreadsheets/d/1DAz0b3NiXrm2ZUul4eWCyKnyW69y0CyB1vlUVj61nG4/export?format=csv&gid=2081111157';

https.get(url, (res) => {
  if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
    https.get(res.headers.location, (res2) => {
      parseResponse(res2);
    });
  } else {
    parseResponse(res);
  }
});

function parseResponse(stream) {
  Papa.parse(stream, {
    header: true,
    complete: (results) => {
      results.data.forEach(row => {
        if (row.Project) {
          console.log(`Project: ${row.Project}, Budget: ${row.Budget}`);
        }
      });
    }
  });
}
