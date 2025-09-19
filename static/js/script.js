document.addEventListener('DOMContentLoaded', () => {
    const P1Input = document.getElementById('P1');
    const T1Input = document.getElementById('T1');
    const P2Input = document.getElementById('P2');
    const T2Input = document.getElementById('T2');
    const HvapInput = document.getElementById('Hvap');
    const resultText = document.getElementById('resultText');
    const resultBox = document.getElementById('resultBox');
    const displaySubstance = document.getElementById('substanceName');
    const substanceSelect = document.getElementById('substance');

    let lastChanged = null;

 async function updateValues() {
  const P1 = parseFloat(P1Input.value);
  const T1 = parseFloat(T1Input.value);
  const Hvap = parseFloat(HvapInput.value);
  if (isNaN(P1) || isNaN(T1) || isNaN(Hvap)) return;

  const payload = { P1, T1, Hvap };
  if (lastChanged === 'P2') payload.P2 = parseFloat(P2Input.value);
  if (lastChanged === 'T2') payload.T2 = parseFloat(T2Input.value);

  try {
    const response = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (lastChanged === 'P2') {
      T2Input.value = result.T2;
      resultText.textContent = `At ${result.P2} Torr → Boiling Point ≈ ${result.T2} °C`;
    } else {
      P2Input.value = result.P2;
      resultText.textContent = `At ${result.T2} °C → Pressure ≈ ${result.P2} Torr`;
    }
    displaySubstance.textContent = substanceSelect.value;
    resultBox.style.display = 'block';
  } catch (err) {
    console.error(err);
  }
}

    // Wire events
    P2Input.addEventListener('input', () => { lastChanged = 'P2'; updateValues(); });
    T2Input.addEventListener('input', () => { lastChanged = 'T2'; updateValues(); });
    [P1Input, T1Input, HvapInput].forEach(i => i.addEventListener('input', updateValues));

    // Bootstrap-select
    $('.selectpicker').selectpicker();
    $('#substance').on('changed.bs.select', function () {
        const selectedOption = $(this).find('option:selected');
        if (!selectedOption.length) return;
        const hvap = selectedOption.attr('data-hvap');
        if (hvap !== undefined) {
            $('#Hvap').val(hvap);
            HvapInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
    });
});


// Altimeter code
    let currentVacuumMbar = 0;
    let currentElevationM = 0;

    function CalculateVacuumAtHeight(height) {
      const P0 = 1013.2034778; 
      const L = 0.0065;
      const T0 = 288.15;
      const g = 9.80665;
      const M = 0.0289644;
      const R = 8.31447;

      const exponent = (g * M) / (R * L);
      const base = 1 - (L * height) / T0;
      const pressureAtHeight = P0 * Math.pow(base, exponent);
      const vacuum = P0 - pressureAtHeight;
      return vacuum.toFixed(2); 
    }

    function updateElevationUnit() {
      const unit = document.getElementById("elevationUnit").value;
      const el = document.getElementById("elevation");

      if (unit === "m") {
        el.textContent = `${currentElevationM.toFixed(2)}`;
      } else if (unit === "ft") {
        el.textContent = `${(currentElevationM * 3.28084).toFixed(2)}`;
      }
    }

    function updateVacuumUnit() {
      const unit = document.getElementById("vacuumUnit").value;
      const vacuumEl = document.getElementById("vacuum");

      if (unit === "mbar") {
        vacuumEl.textContent = `${currentVacuumMbar}`;
      } else if (unit === "torr") {
        const vacuumTorr = (currentVacuumMbar * 0.750062).toFixed(2);
        vacuumEl.textContent = `${vacuumTorr}`;
      } else if (unit === "mmHg") {
        const vacuumMmHg = (currentVacuumMbar * 0.750062).toFixed(2); // same conversion
        vacuumEl.textContent = `${vacuumMmHg}`;
      }
    }

    function getAltitude() {
      const el = document.getElementById("elevation");
      const vacuumEl = document.getElementById("vacuum");

      el.textContent = "Fetching...";
      vacuumEl.textContent = "Fetching...";

      navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        fetch(`https://api.open-elevation.com/api/v1/lookup?locations=${lat},${lon}`)
          .then(res => res.json())
          .then(data => {
            currentElevationM = parseFloat(data.results[0].elevation);
            updateElevationUnit();

            currentVacuumMbar = parseFloat(CalculateVacuumAtHeight(currentElevationM));
            updateVacuumUnit();
          })
          .catch(() => {
            el.textContent = "Error";
            vacuumEl.textContent = "Error";
          });
      }, () => {
        el.textContent = "Location not found";
        vacuumEl.textContent = "Location not found";
      });
    }

    getAltitude();
