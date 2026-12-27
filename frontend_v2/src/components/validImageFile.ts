// Decode the actual image in the editor after this initial type and size check.
export function validImageFile(file: Pick<File, 'type' | 'size'>) {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    && file.size > 0 && file.size <= 8 * 1024 * 1024;
}
