// Batas himpunan sama dengan fungsi fuzzy dan output di script.js
const HIMPUNAN_INPUT = [
    { nama: "Rendah", titik: [0, 0, 30, 50] },
    { nama: "Sedang", titik: [30, 50, 50, 70] },
    { nama: "Tinggi", titik: [50, 70, 100, 100] }
];
const HIMPUNAN_OUTPUT = [
    { nama: "Buruk", titik: [0, 0, 30, 50] },
    { nama: "Cukup", titik: [30, 50, 50, 70] },
    { nama: "Baik", titik: [50, 70, 100, 100] }
];
const WARNA = ["#dc2626", "#d97706", "#16a34a"];

function gambarGrafik(id, judul, himpunan, idInput) {
    const kanvas = document.getElementById(id);
    if (!kanvas) return;
    const g = kanvas.getContext("2d");
    const x = v => 40 + v * 4.4;
    const y = mu => 180 - mu * 130;

    g.clearRect(0, 0, 500, 220);
    g.font = "bold 14px sans-serif";
    g.fillStyle = "#1f2937";
    g.textAlign = "left";
    g.fillText(judul, 40, 20);

    g.font = "11px sans-serif";
    g.strokeStyle = "#9ca3af";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(40, 45);
    g.lineTo(40, 180);
    g.lineTo(485, 180);
    g.stroke();
    g.textAlign = "center";
    for (let v = 0; v <= 100; v += 10) g.fillText(v, x(v), 196);
    [0, 0.5, 1].forEach(mu => g.fillText(mu, 24, y(mu) + 4));

    himpunan.forEach((h, i) => {
        const [a, b, c, d] = h.titik;
        g.strokeStyle = g.fillStyle = WARNA[i];
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x(a), y(a === b ? 1 : 0));
        g.lineTo(x(b), y(1));
        g.lineTo(x(c), y(1));
        g.lineTo(x(d), y(c === d ? 1 : 0));
        g.stroke();
        g.fillText(h.nama, x((b + c) / 2), 40);
    });

    // Garis putus-putus pada nilai yang diketik di form
    const input = idInput && document.getElementById(idInput);
    if (input && input.value !== "") {
        const v = Math.min(100, Math.max(0, Number(input.value)));
        g.strokeStyle = g.fillStyle = "#1f2937";
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(x(v), 45);
        g.lineTo(x(v), 180);
        g.stroke();
        g.setLineDash([]);
        const teks =
