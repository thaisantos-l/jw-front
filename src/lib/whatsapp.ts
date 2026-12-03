/** Brazilian telephone from the CMS, in national or +55 format. */
export function whatsappUrl(phone: string | undefined): string {
  const value = phone?.trim();
  if (!value || value.length > 40 || !/^\+?[0-9\s().-]+$/.test(value))
    return "";
  let digits = value.replace(/\D/g, "");
  if (
    !value.startsWith("+") &&
    (digits.length === 10 || digits.length === 11)
  ) {
    digits = "55" + digits;
  }
  if (!/^55[1-9][0-9](?:[2-5][0-9]{7}|9[0-9]{8})$/.test(digits)) return "";
  return `https://wa.me/${digits}`;
}
