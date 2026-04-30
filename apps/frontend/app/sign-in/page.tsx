"use client";

import SignIn from "@/app/sign-in/_components/sign-in";

export default function Page() {
  return (
    <div className="w-full">
      <div className="bg-gradient-to-b from-[#0e5829] via-[#2c854d] to-[#ffffff] flex items-center flex-col justify-center w-full md:py-10 min-h-screen">
        <div className="w-full max-w-md">
          <SignIn />
        </div>
      </div>
    </div>
  );
}
