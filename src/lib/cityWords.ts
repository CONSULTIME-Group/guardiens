/** Un nom de ville dans une phrase : « de Lyon », « d'Annecy », « du Mans », « des Sables-d'Olonne ». */
export function ofCity(city: string): string {
  if (/^Le /.test(city)) return `du ${city.slice(3)}`;
  if (/^Les /.test(city)) return `des ${city.slice(4)}`;
  return /^[aeiouyàâäéèêëîïôöùûüœæh]/i.test(city) ? `d'${city}` : `de ${city}`;
}
