/* KinerjaKu - halaman Analisis Fuzzy Mamdani (memakai fungsi di script.js) */
(() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const angka = v => Number(v).toLocaleString("id-ID", { maximumFractionDigits: 3 });
    const WARNA = ["#d9485f", "#d99a1c", "#1f9d6b"];
    const INPUT = [["disiplin", "Kedisiplinan"], ["produktivitas", "Produktivitas"], ["tanggungJawab", "Tanggung Jawab"]];

    const tabel = (kepala, baris) =>
        `<div class="fz-scroll"><table><thead><tr>${kepala.map(k => `<th>${k}</th>`).join("")}</tr></thead><tbody>` +
        baris.map(b => `<tr class="${b.kelas || ""}">${b.map(s => `<td>${s}</td>`).join("")}</tr>`).join("") +
        "</tbody></table></div>";

    // Grafik SVG dengan angka sumbu x tiap 10
    function grafik(judul, nama, fungsi, penanda, agregasi) {
        const x = v => 34 + v * 4.5;
        const y = m => 170 - m * 150;
        const titik = f => Array.from({ length: 201 }, (_, i) => `${x(i / 2)},${y(f(i / 2))}`).join(" ");
        let isi = "";
        for (let v = 0; v <= 100; v += 10) {
            isi += `<line x1="${x(v)}" x2="${x(v)}" y1="20" y2="174" class="fz-garis"/><text x="${x(v)}" y="190" text-anchor="middle">${v}</text>`;
        }
        [0, 0.5, 1].forEach(m => { isi += `<text x="24" y="${y(m) + 4}" text-anchor="end">${angka(m)}</text>`; });
        fungsi.forEach((f, i) => {
            isi += `<polyline fill="none" stroke="${WARNA[i]}" stroke-width="2.5" opacity="${agregasi ? 0.4 : 1}" points="${titik(f)}"/>`;
        });
        if (agregasi) isi += `<polygon fill="#6c5ce7" fill-opacity=".2" stroke="#6c5ce7" stroke-width="2.5" points="${x(0)},170 ${titik(agregasi)} ${x(100)},170"/>`;
        isi += `<line x1="${x(penanda)}" x2="${x(penanda)}" y1="14" y2="170" stroke="#222" stroke-dasharray="6 5"/>`;
        return `<figure><figcaption><strong>${judul} = ${angka(penanda)}</strong> ${nama.map((n, i) => `<span><i style="background:${WARNA[i]}"></i>${n}</span>`).join("")}</figcaption>
            <svg viewBox="0 0 500 200" role="img" aria-label="Grafik ${judul}">${isi}</svg></figure>`;
    }

    function tampilkan() {
        const nilai = INPUT.map(([id]) => Number($(`fz-${id}`).value));
        INPUT.forEach(([id], i) => { $(`fz-${id}-label`).textContent = nilai[i]; });
        const h = prosesMamdani(...nilai);

        $("fz-input").innerHTML = INPUT.map(([, judul], i) =>
            `<div>${grafik(judul, ["Rendah", "Sedang", "Tinggi"], [fuzzyRendah, fuzzySedang, fuzzyTinggi], nilai[i])}
            ${tabel(["Rendah", "Sedang", "Tinggi"], [derajatKeanggotaan(nilai[i]).map(angka)])}</div>`).join("");

        const baris = h.aturan.map((r, i) => {
            const b = [`R${i + 1}`, ...r.himpunan, r.hasil, `min(${r.derajat.map(angka).join("; ")}) = ${angka(r.alpha)}`];
            b.kelas = r.alpha > 0 ? "aktif" : "mati";
            return b;
        });
        const kepala = ["Rule", "Kedisiplinan", "Produktivitas", "Tanggung Jawab", "Hasil", "α"];
        $("fz-aktif").innerHTML = tabel(kepala, baris.filter(b => b.kelas === "aktif"));
        $("fz-semua").innerHTML = tabel(kepala, baris);

        const nama = ["Buruk", "Cukup", "Baik"];
        $("fz-agregasi").innerHTML =
            tabel(nama, [nama.map(n => angka(Math.max(...h.aturan.filter(r => r.hasil === n).map(r => r.alpha))))]) +
            grafik("Skor", nama, [outputBuruk, outputCukup, outputBaik], h.skor, z => agregasiPada(z, h.aturan));

        const jumlah = [angka(h.penyebut), angka(h.pembilang)];
        jumlah.unshift("<b>Jumlah</b>");
        $("fz-centroid").innerHTML = tabel(["z", "μ(z)", "z · μ(z)"],
            [...h.titik.map(t => [t.z, angka(t.mu), angka(t.z * t.mu)]), jumlah]);
        $("fz-rumus").textContent = `z* = Σ(z · μ) / Σμ = ${angka(h.pembilang)} / ${angka(h.penyebut)} = ${angka(h.skor)}`;
        $("fz-hasil").innerHTML = `Nilai kinerja = <b>${angka(h.skor)}</b> (${tentukanKategori(h.skor)})`;
    }

    INPUT.forEach(([id]) => $(`fz-${id}`).addEventListener("input", tampilkan));
    $("fz-dari-form").addEventListener("click", () => {
        INPUT.forEach(([id]) => { if ($(id).value !== "") $(`fz-${id}`).value = $(id).value; });
        tampilkan();
    });
    tampilkan();
})();
