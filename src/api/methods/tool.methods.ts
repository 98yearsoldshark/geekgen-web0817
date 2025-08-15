import alova from "..";

// image 对应 springboot 中的MultipartFile
export const recognizeTextFromImage = (image: File) => {
  const formData = new FormData();
  formData.append('file', image);
  
  return alova.Post<{text: string}>('/tool/recognize_text', formData, {
    meta: {
      isFile: true
    }
  });
};
