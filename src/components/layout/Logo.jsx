
export function LogoMark({ className = 'size-8' }) {
  return (
    <img
      src="/wintershield-logo.svg"
      alt="WinterShield"
      className={`${className} object-contain`}
    />
  );
}
