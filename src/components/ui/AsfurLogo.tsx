interface AsfurLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export function AsfurLogo({
  width = 30,
  height = 28,
  className,
}: AsfurLogoProps) {
  return (
    <img
      src="/asfur-logo.svg"
      alt="Asfur"
      width={width}
      height={height}
      className={className}
    />
  );
}
