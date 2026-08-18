import React, { useRef, useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Alert, Card } from '../../../components/ui';
import { 
  Camera, 
  Upload, 
  RefreshCw, 
  ArrowRight, 
  ScanFace
} from 'lucide-react';

export default function SelfieStep({ onAdvance }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState('');

  async function startCamera() {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStreaming(true);
    } catch (err) {
      setCameraError('Could not access camera. You can upload a photo from your device.');
    }
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob((blob) => {
      setCapturedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      const stream = video.srcObject;
      stream?.getTracks().forEach((t) => t.stop());
      setStreaming(false);
    }, 'image/jpeg', 0.9);
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCapturedBlob(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function retake() {
    setCapturedBlob(null);
    setPreviewUrl(null);
  }

  async function submit() {
    if (!capturedBlob) return;
    setError(''); 
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('selfie', capturedBlob, 'selfie.jpg');
      await api.post('/application/selfie', formData, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      await onAdvance();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border border-[#E4E7EC] shadow-xs max-w-2xl">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 7 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">BIOMETRIC LIVENESS CHECK</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Biometric face verification
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Final verification step. Take a live webcam selfie or upload a clear, front-facing portrait to verify against your ID.
      </p>

      <Alert>{error}</Alert>
      {cameraError && <Alert type="warning">{cameraError}</Alert>}

      {/* Viewport Box */}
      <div className="rounded-lg overflow-hidden bg-[#0B2748] aspect-[4/3] max-w-md mx-auto flex items-center justify-center mb-6 relative border border-[#1E3A8A]">
        <video 
          ref={videoRef} 
          className={`w-full h-full object-cover -scale-x-100 ${streaming ? '' : 'hidden'}`} 
          muted 
          playsInline 
        />
        
        {previewUrl && (
          <img 
            src={previewUrl} 
            alt="Captured portrait" 
            className="w-full h-full object-cover" 
          />
        )}

        {!streaming && !previewUrl && (
          <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400">
            <div className="w-12 h-12 rounded-lg bg-[#123B6D] flex items-center justify-center mb-3 text-white">
              <ScanFace className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-white mb-1">Camera Standby</p>
            <p className="text-xs text-slate-300 max-w-xs">
              Click 'Start Live Camera' below or upload an existing image from your files.
            </p>
          </div>
        )}

        {/* Biometric scanning guide overlay */}
        {streaming && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-44 h-56 border-2 border-dashed border-[#70D7CB] rounded-[50%] animate-pulse" />
            <div className="absolute bottom-3 left-0 right-0 text-center">
              <span className="bg-[#0B2748]/90 px-3 py-1 rounded text-xs font-mono text-[#70D7CB] border border-[#70D7CB]/40">
                Align face inside oval guide
              </span>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Interactive Controls */}
      {!previewUrl ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!streaming ? (
            <Button variant="primary" onClick={startCamera} className="h-10 px-5 text-sm font-semibold">
              <Camera className="w-4 h-4 mr-1.5" />
              Start Live Camera
            </Button>
          ) : (
            <Button variant="primary" onClick={capture} className="h-10 px-5 text-sm font-semibold">
              <Camera className="w-4 h-4 mr-1.5" />
              Capture Photo
            </Button>
          )}

          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileUpload} 
            className="hidden" 
            id="selfie-upload-input" 
          />
          <Button 
            type="button" 
            variant="secondary" 
            onClick={() => document.getElementById('selfie-upload-input').click()}
            className="h-10 px-5 text-sm font-semibold"
          >
            <Upload className="w-4 h-4 mr-1.5" />
            Upload Photo
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" onClick={retake} className="h-10 px-5 text-sm font-semibold">
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Retake Photo
          </Button>
          <Button 
            variant="primary" 
            onClick={submit} 
            disabled={loading}
            loading={loading}
            className="h-10 px-6 text-sm font-semibold"
          >
            Submit for Sanction Review
            {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      )}
    </Card>
  );
}
