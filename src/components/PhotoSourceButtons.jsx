import { useRef } from "react";
import { Camera, ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";

// Two ways to add a photo: take one with the camera, or pick one from the gallery or files.
// capture="environment" makes phones open the camera straight away; the gallery button opens the normal picker.
// onChange receives the input's change event, so it works the same as a plain file input.
export default function PhotoSourceButtons({
  onChange,
  disabled = false,
  multiple = false,
  size = "sm",
  variant = "outline",
  className = "",
  buttonClassName = "",
  cameraLabel = "Take photo",
  galleryLabel = "Gallery",
}) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled={disabled}
        className={buttonClassName}
        onClick={() => cameraRef.current?.click()}
      >
        <Camera className="size-4" aria-hidden="true" />
        {cameraLabel}
      </Button>
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled={disabled}
        className={buttonClassName}
        onClick={() => galleryRef.current?.click()}
      >
        <ImageUp className="size-4" aria-hidden="true" />
        {galleryLabel}
      </Button>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onChange} />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={onChange}
      />
    </div>
  );
}
