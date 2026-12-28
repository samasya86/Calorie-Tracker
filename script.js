(() => {
  const form = document.getElementById("calorie-form");
  const unitButtons = document.querySelectorAll(".unit-btn");

  const ageInput = document.getElementById("age");
  const weightInput = document.getElementById("weight");
  const weightUnitLabel = document.getElementById("weight-unit");
  const metricHeightGroup = document.getElementById("metric-height-group");
  const imperialHeightGroup = document.getElementById("imperial-height-group");
  const heightCmInput = document.getElementById("height-cm");
  const heightFtInput = document.getElementById("height-ft");
  const heightInInput = document.getElementById("height-in");
  const activitySelect = document.getElementById("activity");

  const outputs = {
    bmr: document.getElementById("bmr-readout"),
    maintainMain: document.getElementById("maintain-main"),
    maintainRow: document.getElementById("maintain-row"),
    maintainWeekly: document.getElementById("maintain-weekly"),
    loseMain: document.getElementById("lose-main"),
    loseMild: document.getElementById("lose-mild"),
    gainMain: document.getElementById("gain-main"),
    gainLean: document.getElementById("gain-lean"),
    protein: document.getElementById("macro-protein"),
    carbs: document.getElementById("macro-carbs"),
    fat: document.getElementById("macro-fat"),
  };

  let unitSystem = "metric";

  const formatNumber = (value) => Math.round(value).toLocaleString("en-US");

  function setError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      input.classList.add("is-invalid");
      errorEl.textContent = message;
      return false;
    }
    input.classList.remove("is-invalid");
    errorEl.textContent = "";
    return true;
  }

  function validateRange(input, errorId, min, max, label) {
    const val = Number(input.value);
    if (!input.value.trim() || Number.isNaN(val)) {
      return setError(input, errorId, `Enter ${label}.`);
    }
    if (val < min || val > max) {
      return setError(input, errorId, `Enter between ${min} and ${max}.`);
    }
    return setError(input, errorId, "");
  }

  function getMetricsInStandardUnits() {
    const ageValid = validateRange(ageInput, "age-error", 15, 100, "an age");
    let weightValid = false;
    let heightValid = false;

    let weightKg = 0;
    let heightCm = 0;

    if (unitSystem === "metric") {
      weightValid = validateRange(weightInput, "weight-error", 30, 300, "a weight");
      heightValid = validateRange(heightCmInput, "height-cm-error", 100, 250, "a height");
      weightKg = Number(weightInput.value);
      heightCm = Number(heightCmInput.value);
    } else {
      weightValid = validateRange(weightInput, "weight-error", 66, 660, "a weight");
      const ftValid = validateRange(heightFtInput, "height-ft-error", 3, 8, "feet");
      const inValid = validateRange(heightInInput, "height-in-error", 0, 11.9, "inches");
      heightValid = ftValid && inValid;
      weightKg = Number(weightInput.value) * 0.45359237;
      heightCm = (Number(heightFtInput.value) * 12 + Number(heightInInput.value)) * 2.54;
    }

    if (!ageValid || !weightValid || !heightValid) {
      return null;
    }

    const gender = form.querySelector('input[name="gender"]:checked').value;
    const age = Number(ageInput.value);
    const activity = Number(activitySelect.value);

    return { gender, age, weightKg, heightCm, activity };
  }

  function calculateAndRender() {
    const metrics = getMetricsInStandardUnits();
    if (!metrics) return;

    // Mifflin-St Jeor equation
    const genderOffset = metrics.gender === "male" ? 5 : -161;
    const bmr = 10 * metrics.weightKg + 6.25 * metrics.heightCm - 5 * metrics.age + genderOffset;
    const maintain = Math.round(bmr * metrics.activity);

    const loseSteady = Math.max(1200, maintain - 500);
    const loseMild = Math.max(1200, maintain - 250);
    const gainLean = maintain + 250;
    const gainSteady = maintain + 500;

    outputs.bmr.textContent = `Resting BMR: ${formatNumber(bmr)} kcal`;
    outputs.maintainMain.textContent = formatNumber(maintain);
    outputs.maintainRow.textContent = formatNumber(maintain);
    outputs.maintainWeekly.textContent = `${formatNumber(maintain * 7)} kcal`;

    outputs.loseMain.textContent = formatNumber(loseSteady);
    outputs.loseMild.textContent = `${formatNumber(loseMild)} kcal`;

    outputs.gainMain.textContent = formatNumber(gainSteady);
    outputs.gainLean.textContent = `${formatNumber(gainLean)} kcal`;

    // 30% protein (4 kcal/g), 40% carbs (4 kcal/g), 30% fat (9 kcal/g)
    outputs.protein.textContent = `${Math.round((maintain * 0.3) / 4)} g`;
    outputs.carbs.textContent = `${Math.round((maintain * 0.4) / 4)} g`;
    outputs.fat.textContent = `${Math.round((maintain * 0.3) / 9)} g`;
  }

  function switchUnits(nextUnit) {
    if (nextUnit === unitSystem) return;
    unitSystem = nextUnit;

    unitButtons.forEach((btn) => {
      const active = btn.dataset.unit === nextUnit;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (nextUnit === "imperial") {
      const kg = Number(weightInput.value);
      if (!Number.isNaN(kg) && kg > 0) {
        weightInput.value = Math.round(kg * 2.20462262);
      }
      weightInput.min = "66";
      weightInput.max = "660";
      weightInput.step = "1";
      weightUnitLabel.textContent = "lb";

      const cm = Number(heightCmInput.value);
      if (!Number.isNaN(cm) && cm > 0) {
        const totalInches = Math.round(cm / 2.54);
        heightFtInput.value = Math.floor(totalInches / 12);
        heightInInput.value = totalInches % 12;
      }

      metricHeightGroup.classList.add("is-hidden");
      imperialHeightGroup.classList.remove("is-hidden");
    } else {
      const lb = Number(weightInput.value);
      if (!Number.isNaN(lb) && lb > 0) {
        weightInput.value = (lb * 0.45359237).toFixed(1);
      }
      weightInput.min = "30";
      weightInput.max = "300";
      weightInput.step = "0.5";
      weightUnitLabel.textContent = "kg";

      const ft = Number(heightFtInput.value) || 0;
      const inches = Number(heightInInput.value) || 0;
      const totalCm = Math.round((ft * 12 + inches) * 2.54);
      if (totalCm > 0) {
        heightCmInput.value = totalCm;
      }

      imperialHeightGroup.classList.add("is-hidden");
      metricHeightGroup.classList.remove("is-hidden");
    }

    calculateAndRender();
  }

  unitButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchUnits(btn.dataset.unit));
  });

  form.addEventListener("input", calculateAndRender);
  form.addEventListener("change", calculateAndRender);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    calculateAndRender();
  });

  calculateAndRender();
})();
