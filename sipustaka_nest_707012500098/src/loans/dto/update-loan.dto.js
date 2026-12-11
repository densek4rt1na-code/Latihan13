import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional, Min } from 'class-validator';

const toInt = ({ value }) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return '';
    if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  }
  return value;
};

export class UpdateLoanDto {
  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'ID buku harus berupa angka bulat' })
  @Min(1, { message: 'ID buku tidak valid' })
  book_id;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal pinjam harus berupa tanggal yang valid (YYYY-MM-DD)' })
  tanggal_pinjam;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali harus berupa tanggal yang valid (YYYY-MM-DD)' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus Dipinjam atau Dikembalikan',
  })
  status;
}
