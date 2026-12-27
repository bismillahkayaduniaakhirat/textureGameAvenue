// Memasukkan assets/misi.json (cadangan misi saat offline) ke bagian <isi-misi> di supabase/dolan.sql.
// Jalankan dari folder game: node tools/misi_sql.mjs
import fs from 'node:fs';
const J = JSON.parse(fs.readFileSync('assets/misi.json', 'utf8')), F = 'supabase/dolan.sql';
const isi = (a) => { const s = a.map((x) => '  ' + JSON.stringify(x)).join(',\n'); if (s.includes('$isi$')) throw new Error('teks misi tidak boleh memuat $isi$'); return `$isi$[\n${s}\n]$isi$::jsonb`; };
const M = ['id', 'urut', 'judul', 'nama', 'info', 'buka', 'hadiah', 'detik', 'jeda', 'pos', 'rahasia', 'tokoh', 'langkah'], P = ['id', 'nama', 'gaya', 'ucap', 'oceh', 'tamat', 'titipan', 'tokoh'];
const T = { urut: 'int', hadiah: 'int', detik: 'int', jeda: 'int', buka: 'jsonb', pos: 'jsonb', tokoh: 'jsonb', langkah: 'jsonb', oceh: 'jsonb', rahasia: 'boolean', titipan: 'boolean' };
const kolom = (a) => a.map((k) => `${k} ${T[k] || 'text'}`).join(', ');
const sql = `insert into public.dolan_tempat (nama, x, z)
select nama, x, z from jsonb_to_recordset(${isi(J.tempat)}) as t(nama text, x double precision, z double precision)
on conflict (nama) do nothing;

insert into public.dolan_misi (id, hadiah, detik, jeda) values ('ojek', 0, ${J.ojek.detik}, 0) on conflict (id) do nothing; -- hadiah ojek dihitung dari jarak
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('kopi', 15, 8, 120) on conflict (id) do nothing; -- minigame bikin kopi (kopi.js)
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('barista', 45, 25, 900) on conflict (id) do nothing; -- shift barista, empat pesanan (kopi.js)
insert into public.dolan_misi (id, hadiah, detik, jeda) values ('pentol', 35, 25, 600) on conflict (id) do nothing; -- tukang pentol (pentol.js)

insert into public.dolan_misi (${M.join(', ')})
select ${M.join(', ')} from jsonb_to_recordset(${isi(J.misi)}) as t(${kolom(M)})
on conflict (id) do update set ${M.slice(1).map((k) => `${k} = excluded.${k}`).join(', ')}
  where dolan_misi.judul is null; -- hanya baris dari versi lama yang belum punya cerita

insert into public.dolan_penumpang (${P.join(', ')})
select ${P.join(', ')} from jsonb_to_recordset(${isi(J.penumpang)}) as t(${kolom(P)})
on conflict (id) do nothing;
`;
const t = fs.readFileSync(F, 'utf8'), a = '-- <isi-misi>\n', b = '-- </isi-misi>', i = t.indexOf(a), j = t.indexOf(b);
if (i < 0 || j < i) throw new Error('penanda <isi-misi> tidak ada di ' + F);
fs.writeFileSync(F, t.slice(0, i + a.length) + sql + t.slice(j));
console.log(`${J.tempat.length} tempat, ${J.misi.length} misi, ${J.penumpang.length} penumpang ditulis ke ${F}`);
