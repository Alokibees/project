const palette = ["bg-red-100 text-red-600","bg-blue-100 text-blue-600","bg-green-100 text-green-600","bg-purple-100 text-purple-600","bg-orange-100 text-orange-600"];
const sizes = { xs: "w-6 h-6 text-[10px]", sm: "w-8 h-8 text-xs", md: "w-9 h-9 text-sm", lg: "w-11 h-11 text-base" };

export default function Avatar({ name, src, size = "md" }: { name: string; src?: string; size?: "xs"|"sm"|"md"|"lg" }) {
  if (src) return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover`} />;
  const initials = name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  const color = palette[name.charCodeAt(0) % palette.length];
  return <div className={`${sizes[size]} ${color} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}>{initials}</div>;
}
