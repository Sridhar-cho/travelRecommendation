// travel_recommendation.js
const btnSearch = document.getElementById('btnSearch');
const btnResetBtn = document.getElementById('btnReset');
const inputEl = document.getElementById('conditionInput');
const resultDiv = document.getElementById('result');

function bookNow() {
  alert("Enter your destination or keyword in the search bar!");
}

// Small helper to render a card
function cardHTML(item) {
  const img = item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.name || 'image'}">` : '';
  const name = item.name ? item.name : '';
  const desc = item.description ? item.description : '';
  return `
    <div class="card">
      ${img}
      <div class="card-body">
        <h3>${name}</h3>
        ${desc ? `<p>${desc}</p>` : ''}
      </div>
    </div>
  `;
}

async function searchCondition() {
  const raw = inputEl.value.trim();
  const q = raw.toLowerCase();
  resultDiv.innerHTML = '';

  if (!q) {
    resultDiv.innerHTML = '<p>Please type a country, city, temple, or beach.</p>';
    return;
  }

  try {
    const res = await fetch('./travel_recommendation.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const matches = [];

    // Countries + cities
    (data.countries || []).forEach(country => {
      // If country name matches, show a header and all its cities
      if (country.name && country.name.toLowerCase().includes(q)) {
        matches.push({ name: `Country: ${country.name}` });
        (country.cities || []).forEach(city => matches.push(city));
      }
      // Also match within city names/descriptions
      (country.cities || []).forEach(city => {
        const text = `${city.name || ''} ${city.description || ''}`.toLowerCase();
        if (text.includes(q)) matches.push(city);
      });
    });

    // Temples
    (data.temples || []).forEach(t => {
      const text = `${t.name || ''} ${t.description || ''}`.toLowerCase();
      if (text.includes(q)) matches.push(t);
    });

    // Beaches
    (data.beaches || []).forEach(b => {
      const text = `${b.name || ''} ${b.description || ''}`.toLowerCase();
      if (text.includes(q)) matches.push(b);
    });

    if (matches.length === 0) {
      resultDiv.innerHTML = `<p>No results found for "<strong>${raw}</strong>".</p>`;
      return;
    }

    resultDiv.innerHTML = matches.map(cardHTML).join('');
  } catch (err) {
    console.error('Error:', err);
    resultDiv.innerHTML = 'An error occurred while fetching data.';
  }
}

// Hook events
btnSearch.addEventListener('click', searchCondition);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchCondition();
});

// Proper reset
function btnReset() {
  inputEl.value = '';
  resultDiv.innerHTML = '';
  inputEl.focus();
}

// Expose for inline HTML onclick handlers
window.btnReset = btnReset;
window.bookNow = bookNow;