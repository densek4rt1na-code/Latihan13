# Praktikum Modul 13 - REST API NestJS (Blog)

## Menjalankan
1. Pasang Node.js 24 LTS.
2. XAMPP Control Panel: Start Apache dan MySQL.
3. Buka http://localhost/phpmyadmin, buat database `blog_nest` (Langkah 6).
4. Di folder proyek:

       npm install
       npm run start:dev

5. API berjalan di http://localhost:3000/api (coba http://localhost:3000/api/posts).
   Tabel `users` dan `posts` dibuat otomatis.

Sesuaikan `DB_PASSWORD` di `.env` jika MySQL Anda memakai password.

## Ganti NIM
Ubah `nim` pada nama folder `praktikum_nest_nim`, pada `name` di `package.json`,
dan pada nama collection Postman.

## Postman (Langkah 25-33)
1. Import `postman/Blog_NestJS.postman_collection.json`. Variabel dan script sudah terisi.
2. Pada request yang punya field `file`, pilih ulang filenya dari `postman/sample-files/`.
3. Jalankan satu per satu dengan urutan ini (jangan Run Collection, karena urutan
   foldernya membuat Logout dijalankan sebelum pengujian artikel):

   Register Budi, Register Budi (email sama), Register Andi, Login Budi,
   Login Budi (password salah), Login Andi, Profil Budi,
   Create Post (tanpa token), Create Post, Get All Posts, Get Post Detail,
   Open File, Get Post 9999, Update Post, Remove File, Update Post (Andi),
   Delete Post (Andi), Create Post Invalid, Create Post File Salah,
   Delete Post (Budi), Get Post (setelah dihapus), Logout Budi,
   Profil Budi (setelah logout)

Register hanya menghasilkan 201 pada database yang masih kosong; setelah itu 409.
Token berlaku 1 jam; jika muncul 401, login ulang.

## Menghubungkan ReactJS Modul 12 (Langkah 34-37)
Di proyek `praktikum_react_nim`:

1. `npm install` jika folder `node_modules` belum ada.
2. Ubah `.env`:

       VITE_API_URL=http://localhost:3000/api

3. `src/api/client.js`, ubah pesan gagal terhubung:

       throw new Error(
         "Tidak dapat terhubung ke server. Pastikan backend NestJS (npm run start:dev) sedang berjalan.",
       );

4. Ganti tulisan Laravel menjadi NestJS di `Navbar.jsx`, `PostsPage.jsx`,
   `RegisterPage.jsx`, dan `PostFormPage.jsx` (termasuk contoh judul
   "Integrasi ReactJS dan Laravel").
5. Terminal 1 (NestJS): `npm run start:dev`. Terminal 2 (React): `npm run dev`.
   Buka http://localhost:5173.
