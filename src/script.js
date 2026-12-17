// ============================================================================
// 1. DATA PREPARATION, SAMPLING & BOOTSTRAP (ANGGOTA 1)
// ============================================================================
let originalDataset = [];
let testHistory = [];

async function loadAndCleanData(csvPath = "../data/employee.csv") {
  const response = await fetch(csvPath);
  if (!response.ok) {
    throw new Error(`Gagal memuat CSV (${response.status}): ${csvPath}`);
  }

  let text = await response.text();
  text = text.replace(/^\uFEFF/, "");

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) return [];

  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = lines[0].split(delimiter).map((h) => h.trim());

  const numericKeys = new Set([
    "age",
    "joblevel",
    "monthlyincome",
    "yearsatcompany",
    "totalworkingyears",
    "jobsatisfaction",
    "performancerating",
    "employeenumber",
  ]);

  const cleanedData = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(delimiter).map((c) => c.trim());
    if (cells.length !== headers.length) continue;

    const row = {};
    let isValid = true;

    for (let j = 0; j < headers.length; j++) {
      const key = headers[j];
      const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      const val = cells[j];

      if (!val) {
        isValid = false;
        break;
      }

      if (numericKeys.has(normKey)) {
        const num = Number(val.replace(/[^0-9.-]/g, ""));
        if (Number.isNaN(num)) {
          isValid = false;
          break;
        }
        row[key] = num;
      } else {
        row[key] = val;
      }
    }

    if (isValid) cleanedData.push(row);
  }

  return cleanedData;
}

/**
 * Menyiapkan ukuran data uji (N) dari dataset asli:
 * - Sampling jika N < jumlah data asli (1.470)
 * - Full Asli jika N === jumlah data asli
 * - Bootstrap / duplikasi jika N > jumlah data asli
 */
function prepareTestDataset(dataset, targetSize) {
  if (!Array.isArray(dataset) || dataset.length === 0 || targetSize <= 0) {
    return { data: [], method: "-" };
  }

  if (targetSize < dataset.length) {
    const sampled = [];
    for (let i = 0; i < targetSize; i++) {
      sampled.push({ ...dataset[i] });
    }
    return { data: sampled, method: "Sampling" };
  }

  if (targetSize === dataset.length) {
    const full = [];
    for (let i = 0; i < dataset.length; i++) {
      full.push({ ...dataset[i] });
    }
    return { data: full, method: "Full Asli" };
  }

  const bootstrapped = [];
  for (let i = 0; i < targetSize; i++) {
    bootstrapped.push({ ...dataset[i % dataset.length] });
  }
  return { data: bootstrapped, method: "Bootstrap" };
}

function getMonthlyIncome(row) {
  return row["Monthly Income"] !== undefined ? row["Monthly Income"] : row.MonthlyIncome;
}

// ============================================================================
// 2. IMPLEMENTASI MANUAL SORTING & BINARY SEARCH (TANPA FUNGSI BAWAAN)
// ============================================================================

// Merge sort iteratif dipakai untuk mengurutkan data menaik sebelum Binary Search
// (dijalankan di luar blok pengukuran waktu Binary Search).
function sortByMonthlyIncomeAsc(arr) {
  const n = arr.length;
  if (n <= 1) return arr.slice();

  let current = new Array(n);
  for (let i = 0; i < n; i++) current[i] = arr[i];
  let temp = new Array(n);

  for (let width = 1; width < n; width *= 2) {
    for (let leftStart = 0; leftStart < n; leftStart += 2 * width) {
      const mid = Math.min(leftStart + width, n);
      const rightEnd = Math.min(leftStart + 2 * width, n);

      let i = leftStart;
      let j = mid;
      let k = leftStart;

      while (i < mid && j < rightEnd) {
        if (getMonthlyIncome(current[i]) <= getMonthlyIncome(current[j])) {
          temp[k++] = current[i++];
        } else {
          temp[k++] = current[j++];
        }
      }
      while (i < mid) temp[k++] = current[i++];
      while (j < rightEnd) temp[k++] = current[j++];
    }

    const swap = current;
    current = temp;
    temp = swap;
  }

  return current;
}

// --- BINARY SEARCH ITERATIF BERDASARKAN GAJI POKOK (Monthly Income) ---
function binarySearchIterative(sortedArr, targetIncome) {
  let low = 0;
  let high = sortedArr.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midIncome = getMonthlyIncome(sortedArr[mid]);

    if (midIncome === targetIncome) {
      return mid;
    } else if (midIncome < targetIncome) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}

// --- BINARY SEARCH REKURSIF BERDASARKAN GAJI POKOK (Monthly Income) ---
function binarySearchRecursive(sortedArr, targetIncome, low = 0, high = sortedArr.length - 1) {
  if (low > high) {
    return -1;
  }

  const mid = Math.floor((low + high) / 2);
  const midIncome = getMonthlyIncome(sortedArr[mid]);

  if (midIncome === targetIncome) {
    return mid;
  } else if (midIncome < targetIncome) {
    return binarySearchRecursive(sortedArr, targetIncome, mid + 1, high);
  } else {
    return binarySearchRecursive(sortedArr, targetIncome, low, mid - 1);
  }
}

// ============================================================================
// 3. PENGUKURAN RUNNING TIME MURNI BINARY SEARCH (performance.now)
// ============================================================================
function runBinarySearchBenchmark(n, targetIncome) {
  const { data: prepared, method } = prepareTestDataset(originalDataset, n);

  // Urutkan data menaik berdasarkan Monthly Income DI LUAR pengukuran waktu
  const sortedData = sortByMonthlyIncomeAsc(prepared);

  // Ukur waktu eksekusi murni Binary Search Iteratif
  const t0 = performance.now();
  const idxIter = binarySearchIterative(sortedData, targetIncome);
  const t1 = performance.now();
  const iterMs = t1 - t0;

  // Ukur waktu eksekusi murni Binary Search Rekursif
  const t2 = performance.now();
  const idxRec = binarySearchRecursive(sortedData, targetIncome, 0, sortedData.length - 1);
  const t3 = performance.now();
  const recMs = t3 - t2;

  // Kumpulkan seluruh karyawan yang memiliki Monthly Income sama dengan targetIncome
  const matchedRows = [];
  if (idxIter !== -1) {
    let left = idxIter;
    while (left >= 0 && getMonthlyIncome(sortedData[left]) === targetIncome) {
      left--;
    }
    let right = idxIter;
    while (right < sortedData.length && getMonthlyIncome(sortedData[right]) === targetIncome) {
      right++;
    }
    for (let i = left + 1; i < right; i++) {
      matchedRows.push(sortedData[i]);
    }
  }

  return {
    n,
    method,
    targetIncome,
    idxIter,
    idxRec,
    matchedCount: matchedRows.length,
    matchedRows,
    sortedData,
    iterMs,
    recMs,
  };
}

// ============================================================================
// 4. RENDER UI, RIWAYAT, GRAFIK CANVAS & TABEL PRATINJAU
// ============================================================================
function renderMetrics(res) {
  document.getElementById("iterativeTime").textContent = `${res.iterMs.toFixed(4)} ms`;
  document.getElementById("recursiveTime").textContent = `${res.recMs.toFixed(4)} ms`;

  document.getElementById("iterativeDetail").textContent =
    res.idxIter !== -1
      ? `Indeks ${res.idxIter} • N=${res.n.toLocaleString("id-ID")} (${res.method})`
      : `Tidak ditemukan • N=${res.n.toLocaleString("id-ID")} (${res.method})`;

  document.getElementById("recursiveDetail").textContent =
    res.idxRec !== -1
      ? `Indeks ${res.idxRec} • N=${res.n.toLocaleString("id-ID")} (${res.method})`
      : `Tidak ditemukan • N=${res.n.toLocaleString("id-ID")} (${res.method})`;

  const diff = Math.abs(res.iterMs - res.recMs).toFixed(4);
  const fasterLabel = res.iterMs <= res.recMs ? "Iteratif lebih cepat" : "Rekursif lebih cepat";

  if (res.matchedCount > 0) {
    document.getElementById("comparisonSummary").textContent = `${res.matchedCount} Karyawan`;
    document.getElementById("comparisonDetail").textContent =
      `Gaji ${res.targetIncome.toLocaleString("id-ID")} ditemukan • ${fasterLabel} (selisih ${diff} ms)`;
  } else {
    document.getElementById("comparisonSummary").textContent = "0 Cocok";
    document.getElementById("comparisonDetail").textContent =
      `Gaji ${res.targetIncome.toLocaleString("id-ID")} tidak ada • Selisih waktu ${diff} ms`;
  }
}

function renderHistoryTable() {
  const tbody = document.getElementById("historyBody");
  if (testHistory.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">Belum ada pengujian dijalankan.</td></tr>`;
    return;
  }

  tbody.innerHTML = testHistory
    .map(
      (item) => `
      <tr>
        <td><strong>${item.targetIncome.toLocaleString("id-ID")}</strong></td>
        <td>${item.n.toLocaleString("id-ID")}</td>
        <td>${item.method}</td>
        <td>${item.matchedCount}</td>
        <td>${item.iterMs.toFixed(4)}</td>
        <td>${item.recMs.toFixed(4)}</td>
      </tr>
    `
    )
    .join("");
}

function renderDataPreview(rows, subtitleText) {
  const tbody = document.getElementById("dataPreviewBody");
  document.getElementById("previewSubtitle").textContent = subtitleText;

  if (!rows || rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10" class="empty-cell">
          Tidak ada data karyawan yang cocok dengan target Monthly Income tersebut.
        </td>
      </tr>
    `;
    return;
  }

  const slice = rows.slice(0, 20);
  tbody.innerHTML = slice
    .map((row, idx) => {
      const jobRole = row["Job Role"] ?? row.JobRole ?? "-";
      const jobLevel = row["Job Level"] ?? row.JobLevel ?? "-";
      const income = getMonthlyIncome(row) ?? "-";
      const years = row["Years At Company"] ?? row.YearsAtCompany ?? "-";
      const overTime = row["Over Time"] ?? row.OverTime ?? "-";
      const attrition = row.Attrition ?? "-";
      const pillClass = attrition === "Yes" ? "pill-yes" : "pill-no";

      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${row.Age}</td>
          <td>${row.Gender}</td>
          <td>${row.Department}</td>
          <td>${jobRole}</td>
          <td>${jobLevel}</td>
          <td><strong>${Number(income).toLocaleString("id-ID")}</strong></td>
          <td>${years}</td>
          <td>${overTime}</td>
          <td><span class="pill ${pillClass}">${attrition}</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderChart() {
  const canvas = document.getElementById("chartCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  if (testHistory.length === 0) {
    ctx.fillStyle = "#64748b";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Jalankan Binary Search untuk menampilkan grafik perbandingan waktu.",
      width / 2,
      height / 2
    );
    return;
  }

  const items = testHistory.slice(0, 6).reverse();
  const padding = { top: 36, right: 20, bottom: 46, left: 58 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  let maxVal = 0.0005;
  items.forEach((it) => {
    if (it.iterMs > maxVal) maxVal = it.iterMs;
    if (it.recMs > maxVal) maxVal = it.recMs;
  });

  // Legenda
  ctx.font = "12px sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(padding.left, 10, 12, 12);
  ctx.fillStyle = "#1e293b";
  ctx.fillText("Iteratif (ms)", padding.left + 18, 20);

  ctx.fillStyle = "#ea580c";
  ctx.fillRect(padding.left + 115, 10, 12, 12);
  ctx.fillStyle = "#1e293b";
  ctx.fillText("Rekursif (ms)", padding.left + 133, 20);

  // Grid horizontal
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  const gridLines = 4;
  for (let g = 0; g <= gridLines; g++) {
    const y = padding.top + (plotH / gridLines) * g;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    const labelVal = (maxVal * (1 - g / gridLines)).toFixed(4);
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(labelVal, padding.left - 8, y + 4);
  }

  // Batang Iteratif vs Rekursif
  const groupW = plotW / items.length;
  const barW = Math.min(26, groupW * 0.3);

  items.forEach((it, idx) => {
    const centerX = padding.left + groupW * idx + groupW / 2;
    const iterH = (it.iterMs / maxVal) * plotH;
    const recH = (it.recMs / maxVal) * plotH;

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(centerX - barW - 3, padding.top + plotH - iterH, barW, iterH);

    ctx.fillStyle = "#ea580c";
    ctx.fillRect(centerX + 3, padding.top + plotH - recH, barW, recH);

    ctx.fillStyle = "#334155";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`N=${it.n}`, centerX, height - 22);
    ctx.fillStyle = "#64748b";
    ctx.font = "10px sans-serif";
    ctx.fillText(`Gaji ${it.targetIncome}`, centerX, height - 8);
  });
}

// ============================================================================
// 5. EVENT HANDLERS & INISIALISASI
// ============================================================================
function getSelectedN() {
  const preset = document.getElementById("sizePresetSelect").value;
  if (preset === "custom") {
    const val = parseInt(document.getElementById("customSizeInput").value, 10);
    return Number.isNaN(val) || val < 1 ? 100 : val;
  }
  return parseInt(preset, 10);
}

function updateModeHelper() {
  const n = getSelectedN();
  const total = originalDataset.length || 1470;
  const modeInfo = document.getElementById("modeInfo");

  if (n < total) {
    modeInfo.innerHTML = `Mode data: <strong>Sampling</strong> (${n.toLocaleString("id-ID")} dari ${total.toLocaleString("id-ID")} data asli). Data diurutkan menaik (<code>ASC</code>) berdasarkan <code>Monthly Income</code> di luar blok pengukuran waktu Binary Search.`;
  } else if (n === total) {
    modeInfo.innerHTML = `Mode data: <strong>Full Dataset Asli</strong> (${total.toLocaleString("id-ID")} baris). Data diurutkan menaik (<code>ASC</code>) berdasarkan <code>Monthly Income</code> di luar blok pengukuran waktu Binary Search.`;
  } else {
    modeInfo.innerHTML = `Mode data: <strong>Bootstrap / Duplikasi</strong> (menggandakan data asli hingga ${n.toLocaleString("id-ID")} baris). Data diurutkan menaik (<code>ASC</code>) berdasarkan <code>Monthly Income</code> di luar blok pengukuran waktu Binary Search.`;
  }
}

document.getElementById("sizePresetSelect").addEventListener("change", (e) => {
  const isCustom = e.target.value === "custom";
  document.getElementById("customSizeGroup").style.display = isCustom ? "flex" : "none";
  updateModeHelper();
});

document.getElementById("customSizeInput").addEventListener("input", updateModeHelper);

document.getElementById("quickTargetSelect").addEventListener("change", (e) => {
  if (e.target.value !== "") {
    document.getElementById("searchTargetInput").value = e.target.value;
  }
});

document.getElementById("runBtn").addEventListener("click", () => {
  const n = getSelectedN();
  const targetIncome = Number(document.getElementById("searchTargetInput").value);

  if (Number.isNaN(targetIncome)) {
    alert("Masukkan nilai target gaji pokok (Monthly Income) berupa angka.");
    return;
  }

  const res = runBinarySearchBenchmark(n, targetIncome);
  testHistory.unshift(res);
  renderMetrics(res);
  renderHistoryTable();
  renderChart();

  renderDataPreview(
    res.matchedRows,
    res.matchedCount > 0
      ? `Menampilkan ${Math.min(res.matchedCount, 20)} dari ${res.matchedCount} karyawan dengan Monthly Income = ${targetIncome.toLocaleString("id-ID")} (N = ${n.toLocaleString("id-ID")}).`
      : `Tidak ditemukan karyawan dengan Monthly Income = ${targetIncome.toLocaleString("id-ID")} pada N = ${n.toLocaleString("id-ID")}.`
  );
});

document.getElementById("benchmarkBtn").addEventListener("click", () => {
  const targetIncome = Number(document.getElementById("searchTargetInput").value);
  if (Number.isNaN(targetIncome)) {
    alert("Masukkan nilai target gaji pokok (Monthly Income) berupa angka.");
    return;
  }

  const sizes = [100, 500, 1000, 1470, 3000, 5000, 10000];
  let lastRes = null;

  for (const n of sizes) {
    const res = runBinarySearchBenchmark(n, targetIncome);
    testHistory.unshift(res);
    lastRes = res;
  }

  if (lastRes) {
    renderMetrics(lastRes);
    renderHistoryTable();
    renderChart();
    renderDataPreview(
      lastRes.matchedRows,
      lastRes.matchedCount > 0
        ? `Hasil pengujian terakhir (N = ${lastRes.n.toLocaleString("id-ID")}): ${lastRes.matchedCount} karyawan dengan Monthly Income = ${targetIncome.toLocaleString("id-ID")}.`
        : `Hasil pengujian terakhir (N = ${lastRes.n.toLocaleString("id-ID")}): tidak ditemukan Monthly Income = ${targetIncome.toLocaleString("id-ID")}.`
    );
  }
});

document.getElementById("resetBtn").addEventListener("click", () => {
  testHistory = [];
  document.getElementById("iterativeTime").textContent = "-";
  document.getElementById("recursiveTime").textContent = "-";
  document.getElementById("comparisonSummary").textContent = "-";
  document.getElementById("iterativeDetail").textContent = "Belum dijalankan";
  document.getElementById("recursiveDetail").textContent = "Belum dijalankan";
  document.getElementById("comparisonDetail").textContent = "Menunggu hasil pencarian";
  renderHistoryTable();
  renderChart();
  renderDataPreview(
    sortByMonthlyIncomeAsc(originalDataset),
    "Menampilkan 20 baris pertama dari dataset bersih (terurut menaik berdasarkan Monthly Income)."
  );
});

async function initApp() {
  const statusEl = document.getElementById("datasetStatus");
  try {
    originalDataset = await loadAndCleanData("../data/employee.csv");
    statusEl.textContent = `Dataset Siap: ${originalDataset.length.toLocaleString("id-ID")} baris bersih`;
    document.getElementById("runBtn").disabled = false;
    document.getElementById("benchmarkBtn").disabled = false;
    updateModeHelper();
    renderChart();
    renderDataPreview(
      sortByMonthlyIncomeAsc(originalDataset),
      "Menampilkan 20 baris pertama dari dataset bersih (terurut menaik berdasarkan Monthly Income)."
    );
  } catch (err) {
    statusEl.textContent = "Gagal memuat dataset";
    statusEl.classList.add("error");
    console.error(err);
  }
}

initApp();