import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// `npm run dev` varsayılan olarak yalnızca localhost'tan açılan sayfada çalışır. Uygulama 127.0.0.1 ya da
// bu bilgisayarın ağ adresiyle (örneğin telefondan) açılınca da düğmeler çalışsın diye o adresler eklenir.
// Yalnızca geliştirme modunu etkiler.
const buBilgisayar = Object.values(networkInterfaces())
  .flatMap((adresler) => adresler ?? [])
  .filter((a) => a.family === "IPv4")
  .map((a) => a.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", ...buBilgisayar],
};

export default nextConfig;
