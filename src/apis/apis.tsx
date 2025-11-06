import { useMutation } from "@tanstack/react-query";
import { getIrysUploader } from "../hooks/IrysUploder";
export const useIrysUpload = () => {
  return useMutation({
    mutationFn: async () => {
      const irysUploader = await getIrysUploader();
      const response = await irysUploader.upload("hello world");
      return response;
    },
    onError: (error: any) => {
      console.error("❌ Upload failed:", error.message || error);
    },
  });
};
