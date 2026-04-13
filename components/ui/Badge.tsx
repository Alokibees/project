const colors: Record<string, string> = {
  red: "bg-red-50 text-red-600", green: "bg-green-50 text-green-600",
  blue: "bg-blue-50 text-blue-600", yellow: "bg-yellow-50 text-yellow-700",
  purple: "bg-purple-50 text-purple-600", gray: "bg-gray-100 text-gray-600",
  orange: "bg-orange-50 text-orange-600",
};

export default function Badge({ label, color = "gray" }: { label: string; color?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.gray}`}>
      {label}
    </span>
  );
}
