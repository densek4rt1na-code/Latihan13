import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

function formatDateOnly(value) {
  if (!value) return value;
  if (value instanceof Date) {
    return value.toISOString().split('T')[0];
  }
  return String(value).split('T')[0];
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book), ConfigService)
export class LoansService {
  constructor(loansRepository, booksRepository, config) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(loan) {
    const appUrl = (this.config.get('APP_URL') || 'http://localhost:3000').replace(
      /\/$/,
      '',
    );
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: formatDateOnly(loan.tanggal_pinjam),
      tanggal_kembali: formatDateOnly(loan.tanggal_kembali),
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            judul: loan.book.judul,
            penulis: loan.book.penulis,
            penerbit: loan.book.penerbit,
            tahun_terbit: loan.book.tahun_terbit,
            stok: loan.book.stok,
            cover: loan.book.cover,
            cover_url: loan.book.cover
              ? `${appUrl}/api/books/${loan.book.id}/cover`
              : null,
            created_at: loan.book.created_at,
            updated_at: loan.book.updated_at,
          }
        : null,
      user: loan.user
        ? { id: loan.user.id, name: loan.user.name, email: loan.user.email }
        : null,
    };
  }

  async findEntity(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new NotFoundException('Peminjaman tidak ditemukan');
    }

    const loan = await this.loansRepository.findOne({
      where: { id: numericId },
      relations: { book: true, user: true },
    });
    if (!loan) {
      throw new NotFoundException('Peminjaman tidak ditemukan');
    }
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (Number(loan.user_id) !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah peminjaman ini',
      );
    }
    return loan;
  }

  async ensureBookExists(bookId) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(bookId) },
    });
    if (!book) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { book_id: ['Buku yang dipilih tidak ditemukan'] },
      });
    }
  }

  ensureValidDates(tanggalPinjam, tanggalKembali) {
    const start = formatDateOnly(tanggalPinjam);
    const end = formatDateOnly(tanggalKembali);
    if (end < start) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali harus sama atau setelah tanggal pinjam',
          ],
        },
      });
    }
  }

  async findAll() {
    const loans = await this.loansRepository.find({
      relations: { book: true, user: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, userId) {
    await this.ensureBookExists(data.book_id);
    this.ensureValidDates(data.tanggal_pinjam, data.tanggal_kembali);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: formatDateOnly(data.tanggal_pinjam),
        tanggal_kembali: formatDateOnly(data.tanggal_kembali),
        status: data.status || 'Dipinjam',
      }),
    );

    return this.findOne(loan.id);
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);

    if (data.book_id !== undefined) {
      await this.ensureBookExists(data.book_id);
      loan.book_id = Number(data.book_id);
    }

    const nextPinjam =
      data.tanggal_pinjam !== undefined ? data.tanggal_pinjam : loan.tanggal_pinjam;
    const nextKembali =
      data.tanggal_kembali !== undefined ? data.tanggal_kembali : loan.tanggal_kembali;

    this.ensureValidDates(nextPinjam, nextKembali);

    if (data.tanggal_pinjam !== undefined) {
      loan.tanggal_pinjam = formatDateOnly(data.tanggal_pinjam);
    }
    if (data.tanggal_kembali !== undefined) {
      loan.tanggal_kembali = formatDateOnly(data.tanggal_kembali);
    }
    if (data.status !== undefined) {
      loan.status = data.status;
    }

    await this.loansRepository.save(loan);
    return this.findOne(loan.id);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
