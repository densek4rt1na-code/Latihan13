import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

const toInt = ({ value }) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return '';
    if (/^-?\d+$/.test(trimmed)) return Number(trimmed);
  }
  return value;
};

const currentYear = new Date().getFullYear();

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(255, { message: 'Judul buku maksimal 255 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(255, { message: 'Penulis maksimal 255 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(255, { message: 'Penerbit maksimal 255 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(currentYear, { message: `Tahun terbit maksimal ${currentYear}` })
  tahun_terbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  @IsOptional()
  @IsIn(['PATCH', 'PUT'])
  _method;

  @IsOptional()
  @IsIn(['0', '1', 0, 1, 'true', 'false', true, false])
  remove_cover;

  @IsOptional()
  cover;
}
