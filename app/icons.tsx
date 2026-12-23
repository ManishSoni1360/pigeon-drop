// Small inline icons (no icon library needed)
type P = { size?: number };
const svg = (size: number, path: React.ReactNode) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {path}
  </svg>
);

export const Logo = ({ size = 18 }: P) =>
  svg(size, <><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></>);
export const UploadIcon = ({ size = 28 }: P) =>
  svg(size, <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></>);
export const TextIcon = ({ size = 16 }: P) =>
  svg(size, <><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /></>);
export const FileIcon = ({ size = 16 }: P) =>
  svg(size, <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>);
export const DownloadIcon = ({ size = 18 }: P) =>
  svg(size, <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>);
export const ClockIcon = ({ size = 14 }: P) =>
  svg(size, <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>);
export const CheckIcon = ({ size = 18 }: P) => svg(size, <path d="M20 6 9 17l-5-5" />);
export const XIcon = ({ size = 16 }: P) => svg(size, <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>);
export const LinkOffIcon = ({ size = 36 }: P) =>
  svg(size, <><path d="M9 17H7A5 5 0 0 1 7 7" /><path d="M15 7h2a5 5 0 0 1 4 8" /><path d="M8 12h4" /><path d="m2 2 20 20" /></>);
