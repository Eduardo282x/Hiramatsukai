const beltColors: Record<string, string> = {
  Blanco: "bg-white text-gray-800",
  "Blanco Punta Amarillo": "bg-white text-gray-800",
  "Blanco Raya Amarillo": "bg-white text-gray-800",
  Amarillo: "bg-yellow-200 text-yellow-800",
  Naranja: "bg-orange-300 text-orange-800",
  Verde: "bg-green-100 text-green-800",
  Azul: "bg-blue-100 text-blue-800",
  Marrón: "bg-yellow-800 text-white",
  Negro: "bg-gray-900 text-white",
  Rojo: "bg-red-800 text-white",
};

const outlinedBeltColors: Record<string, string> = {
  Blanco: "bg-gray-100 text-gray-800 border-border",
  Amarillo: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Naranja: "bg-orange-100 text-orange-800 border-orange-300",
  Verde: "bg-green-100 text-green-800 border-green-300",
  Azul: "bg-blue-100 text-blue-800 border-blue-300",
  Marrón: "bg-yellow-800 text-white border-yellow-900",
  Negro: "bg-gray-900 text-white border-gray-950",
  Rojo: "bg-red-800 text-white border-red-900",
};

export const getBeltColor = (grado: string) =>
  beltColors[grado] || "bg-gray-100 text-gray-800";

export const getBeltColorOutlined = (grado: string) =>
  outlinedBeltColors[grado] || "bg-gray-100 text-gray-800 border-border";
