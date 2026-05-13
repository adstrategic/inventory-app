import Image from "next/image";
import { SupplierJoinForm } from "./supplier-join-form";

export default async function JoinSupplierPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#0e5829] via-[#2c854d] to-background px-4 py-8 md:py-14">
      <div className="flex flex-col items-center justify-center gap-8">
        <Image src="/logocimablanco.png" alt="Logo" width={200} height={200} />
        <SupplierJoinForm token={token} />
      </div>
    </div>
  );
}
