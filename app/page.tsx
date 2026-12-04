 "use client";

import { useEffect, useMemo, useState } from "react";

type Seat = { id: string; code: string; status: "AVAILABLE" | "BOOKED" };
type Show = { id: string; showTime: string; price: number; seats: Seat[] };
type BookingResponse = { booking?: { code: string; total: number; seats: Seat[] }; error?: string };

const seatOrder = ["A8","A7","A6","A5","A4","A3","A2","A1","B8","B7","B6","B5","B4","B3","B2","B1","C4","C1","C3","C2"];
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [shows, setShows] = useState<Show[]>([]);
  const [showId, setShowId] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [ticketCode, setTicketCode] = useState("");

  async function loadShows(keepSelection = false) {
    setLoading(true);
    try {
      const response = await fetch("/api/shows", { cache: "no-store" });
      if (!response.ok) throw new Error("Gagal mengambil jadwal.");
      const data: Show[] = await response.json();
      setShows(data);
      setShowId((current) => data.some((s) => s.id === current) ? current : data[0]?.id ?? "");
      if (!keepSelection) setSelected([]);
    } catch {
      setMessage("Jadwal belum tersedia. Pastikan database sudah disiapkan.");
    } finally { setLoading(false); }
  }

  useEffect(() => { loadShows(); }, []);
  const current = shows.find((s) => s.id === showId);
  const seatsByCode = useMemo(() => new Map(current?.seats.map((s) => [s.code, s]) ?? []), [current]);
  const total = selected.length * (current?.price ?? 0);

  function changeShow(id: string) { setShowId(id); setSelected([]); setMessage(""); setTicketCode(""); }
  function toggleSeat(code: string) {
    const seat = seatsByCode.get(code);
    if (!seat || seat.status === "BOOKED") return;
    setSelected((old) => old.includes(code) ? old.filter((s) => s !== code) : [...old, code]);
  }

  async function submitBooking() {
    if (!current || !name.trim() || !email.trim() || !phone.trim() || selected.length === 0) {
      setMessage("Lengkapi nama, email, nomor WhatsApp, dan pilih kursi."); return;
    }
    setSending(true); setMessage(""); setTicketCode("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showId, name, email, phone, seats: selected })
      });
      const data: BookingResponse = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Pemesanan gagal.");
      setTicketCode(data.booking?.code ?? "");
      setMessage(`Pemesanan berhasil! Total ${money(data.booking?.total ?? total)}.`);
      setSelected([]);
      await loadShows(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Terjadi kesalahan.");
      await loadShows(true);
    } finally { setSending(false); }
  }

  return <main>
    <header className="topbar"><a className="brand" href="#">CINEMA<span>KU</span></a><nav><a href="#film">Film</a><a href="#jadwal">Jadwal</a><a href="#kursi">Pilih Kursi</a></nav><a className="navbutton" href="#kursi">Pesan Tiket</a></header>
    <div className="container">
      <section className="hero" id="film">
        <div className="posterWrap"><img className="poster" src="/images/poster-selagi-kau-disini.jpeg" alt="Poster film Selagi Kau Disini" /></div>
        <div className="heroText"><p className="eyebrow">FESTIVAL FILM SMK MULTICOMP</p><h1>SELAGI KAU<br/>DISINI</h1><p className="description">Sebuah film karya <b>Rafa Abyan</b>. Saksikan kisah <i>Selagi Kau Disini</i> di layar festival dan amankan tempat dudukmu sekarang.</p><div className="chips"><span>15 Desember 2026</span><span>WANA PICTURES</span><span>RDC STUDIO × BINARA PICTURES</span></div><a className="goldButton" href="#jadwal">Pilih Jadwal & Kursi <b>→</b></a></div>
      </section>

      <section className="section" id="jadwal"><div className="sectionTitle"><div><p className="eyebrow">TENTUKAN WAKTU MENONTON</p><h2>Pilih Jadwal</h2></div><p className="muted">Selasa, 15 Desember 2026</p></div>
        <div className="panel"><p className="muted">Pilih salah satu sesi penayangan.</p><div className="times">{loading ? <span>Memuat jadwal…</span> : shows.map((show) => <button key={show.id} onClick={() => changeShow(show.id)} className={showId === show.id ? "time active" : "time"}>{show.showTime.replace(":", ".")} WIB</button>)}</div></div>
      </section>

      <section className="section" id="kursi"><div className="sectionTitle"><div><p className="eyebrow">ATUR TEMPAT DUDUKMU</p><h2>Pilih Kursi</h2></div><p className="muted">Klik kursi yang masih tersedia</p></div>
        <div className="panel"><div className="screen"></div><p className="screenLabel">SCREEN / LAYAR</p>
          <div className="seatLayout"><div className="seatGroup">{seatOrder.slice(0,8).map((code) => <SeatButton key={code} code={code} seat={seatsByCode.get(code)} selected={selected.includes(code)} onClick={toggleSeat}/>)}</div>
            <div className="centerSeats">{seatOrder.slice(16).map((code) => <SeatButton key={code} code={code} seat={seatsByCode.get(code)} selected={selected.includes(code)} onClick={toggleSeat}/>)}</div>
            <div className="seatGroup">{seatOrder.slice(8,16).map((code) => <SeatButton key={code} code={code} seat={seatsByCode.get(code)} selected={selected.includes(code)} onClick={toggleSeat}/>)}</div>
          </div>
          <div className="legend"><span><i className="dot available"/> Tersedia</span><span><i className="dot booked"/> Sudah terisi</span><span><i className="dot chosen"/> Pilihan kamu</span></div>
          <p className="muted center">{loading ? "Memuat status kursi…" : `${selected.length} kursi dipilih`}</p>
        </div>
      </section>

      <section className="section"><div className="sectionTitle"><div><p className="eyebrow">SELESAIKAN PEMESANAN</p><h2>Data Pemesan</h2></div></div>
        <div className="bookingGrid"><div className="panel formPanel">
          <label>Nama lengkap<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Masukkan nama lengkap"/></label>
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com"/></label>
          <label>Nomor WhatsApp<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></label>
          <button className="goldButton submit" onClick={submitBooking} disabled={sending || loading}>{sending ? "Memproses…" : "Konfirmasi Pesanan"}</button>
          {message && <div className={ticketCode ? "notice success" : "notice"}>{message}{ticketCode && <><br/><b>Kode booking: {ticketCode}</b></>}</div>}
        </div><aside className="panel summary"><p className="eyebrow">RINGKASAN PESANAN</p><Summary label="Film" value="Selagi Kau Disini"/><Summary label="Tanggal" value="15 Des 2026"/><Summary label="Jam" value={current ? current.showTime.replace(":", ".") + " WIB" : "-"}/><Summary label="Kursi" value={selected.length ? [...selected].sort().join(", ") : "Belum dipilih"}/><Summary label="Jumlah tiket" value={String(selected.length)}/><Summary label="Harga / tiket" value={money(current?.price ?? 25000)}/><div className="totalLine"><span>Total</span><strong>{money(total)}</strong></div><p className="smallNote">Harga awal Rp25.000 per tiket. Ubah harga melalui data Show di database. Pembayaran online belum diaktifkan.</p></aside></div>
      </section>
    </div>
    <footer>© 2026 CinemaKu · WANA PICTURES · Selagi Kau Disini</footer>
  </main>;
}

function SeatButton({ code, seat, selected, onClick }: { code: string; seat?: Seat; selected: boolean; onClick: (code: string) => void }) {
  const booked = !seat || seat.status === "BOOKED";
  return <button type="button" title={booked ? "Sudah terisi" : `Pilih kursi ${code}`} disabled={booked} onClick={() => onClick(code)} className={`seat ${booked ? "booked" : ""} ${selected ? "selected" : ""}`}>{code}</button>;
}
function Summary({ label, value }: { label: string; value: string }) { return <div className="summaryLine"><span>{label}</span><b>{value}</b></div>; }
