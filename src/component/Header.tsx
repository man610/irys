// HeaderComp.tsx
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useIrysUpload } from "../apis/apis";
import { useState } from "react";

export default function HeaderComp() {
  const [id, setId] = useState<string | null>(null);
  const { isConnected } = useAccount();
  const upload = useIrysUpload();

  const handleUpload = async () => {
    try {
      const result = await upload.mutateAsync();
      // Assuming the result contains an id property
      if (result?.id) {
        setId(result.id);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <h1 className="text-2xl font-extrabold text-indigo-600 cursor-pointer hover:text-indigo-700 transition-colors duration-200">
          IRYS
        </h1>

        <div className="flex items-center gap-4">
          <ConnectButton />
        </div>
      </header>

      {isConnected && (
        <section className="max-w-2xl mx-auto mt-8 p-6 bg-white shadow-md rounded-xl border border-gray-100">
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 font-medium text-center">
            ✅ You are connected to your wallet!
          </div>

          <p className="text-gray-700 text-center mb-6 text-lg">
            Upload your first{" "}
            <span className="font-semibold text-indigo-600">HelloWorld</span> on
            Irys 🚀
          </p>

          <div className="flex justify-center">
            <button
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600 disabled:hover:shadow-md"
              onClick={handleUpload}
              disabled={upload.isPending}
            >
              {upload.isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Uploading...
                </span>
              ) : (
                "Submit"
              )}
            </button>
          </div>

          {id && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-700 font-medium text-center mb-2">
                ✅ Upload Successful!
              </p>
              <a
                href={`https://devnet.irys.xyz/${id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-700 underline font-medium break-all block text-center transition-colors duration-200"
              >
                View on Irys: {id}
              </a>
            </div>
          )}
        </section>
      )}
    </>
  );
}