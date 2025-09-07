
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
      } else {
        alert('Please upload a valid image file (e.g., JPG, PNG).');
      }
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onImageUpload]);

  return (
    <div className="w-full max-w-2xl text-center p-4">
       <h2 className="text-3xl font-bold mb-2 text-slate-800 dark:text-gray-100">Upload Your Photo</h2>
      <p className="text-slate-500 dark:text-gray-400 mb-8">Get started by uploading a photo of your dish.</p>
      <label
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300 ease-in-out
                    ${isDragging 
                      ? 'border-orange-500 bg-orange-100/50 dark:bg-gray-700/50 scale-105 ring-4 ring-orange-500/30' 
                      : 'border-slate-400 bg-slate-100/30 hover:bg-slate-200/50 dark:border-gray-600 dark:bg-gray-800/30 dark:hover:bg-gray-700/50'}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <UploadIcon className="w-10 h-10 mb-4 text-slate-500 dark:text-gray-400"/>
          <p className="mb-2 text-lg text-slate-600 dark:text-gray-400"><span className="font-semibold text-orange-500 dark:text-orange-400">Click to upload</span> or drag and drop</p>
          <p className="text-sm text-slate-400 dark:text-gray-500">PNG, JPG, or WEBP</p>
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="hidden" 
          accept="image/png, image/jpeg, image/webp"
          onChange={(e) => handleFileChange(e.target.files)}
        />
      </label>
    </div>
  );
};

export default ImageUploader;